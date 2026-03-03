import { Env, FileMetadata } from "../types";
import { generateId } from "../id";

const DEFAULT_EXPIRE_HOURS = 24;
const MAX_EXPIRE_HOURS = 7 * 24;
const MAX_MPU_CREATE_BODY_BYTES = 8192;
const FILE_KEY_RE = /^files\/([A-Za-z0-9]{16})$/;
const ID_RE = /^[A-Za-z0-9]{16}$/;

async function safeJsonParse<T>(request: Request): Promise<T | null> {
  try {
    return await request.json<T>();
  } catch {
    return null;
  }
}

interface MultipartState {
  id: string;
  key: string;
  uploadId: string;
  ownerId: string;
  createdAt: string;
  expiresAt: string;
}

function getStateKeyForFileKey(key: string): string | null {
  const match = key.match(FILE_KEY_RE);
  if (!match) return null;
  return `files/${match[1]}.__mpu_state.json`;
}

async function loadMultipartState(env: Env, key: string): Promise<MultipartState | null> {
  const stateKey = getStateKeyForFileKey(key);
  if (!stateKey) return null;
  const stateObj = await env.BUCKET.get(stateKey);
  if (!stateObj) return null;
  return stateObj.json<MultipartState>();
}

async function deleteMultipartState(env: Env, key: string): Promise<void> {
  const stateKey = getStateKeyForFileKey(key);
  if (!stateKey) return;
  await env.BUCKET.delete(stateKey);
}

export async function handleMpuCreate(
  request: Request,
  env: Env,
  url: URL,
  ownerId: string,
): Promise<Response> {
  const contentLength = Number.parseInt(request.headers.get("content-length") || "", 10);
  if (Number.isFinite(contentLength) && contentLength > MAX_MPU_CREATE_BODY_BYTES) {
    return Response.json({ error: "Request body too large" }, { status: 413 });
  }

  const body = await safeJsonParse<{
    filename: string;
    contentType?: string;
    size: number;
    expireHours?: number;
  }>(request);
  if (!body || typeof body.filename !== "string" || !Number.isFinite(body.size) || body.size <= 0) {
    return Response.json({ error: "Invalid multipart create request" }, { status: 400 });
  }

  body.filename = body.filename.slice(0, 255);
  if (body.contentType) body.contentType = body.contentType.slice(0, 255);

  const id = generateId();
  const key = `files/${id}`;
  const expireHours = Math.min(
    Math.max(body.expireHours || DEFAULT_EXPIRE_HOURS, 1),
    MAX_EXPIRE_HOURS,
  );
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expireHours * 60 * 60 * 1000);

  const metadata: FileMetadata = {
    filename: body.filename,
    contentType: body.contentType || "application/octet-stream",
    uploadedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    size: String(body.size),
  };

  const mpu = await env.BUCKET.createMultipartUpload(key, {
    customMetadata: metadata,
    httpMetadata: { contentType: metadata.contentType },
  });

  const stateKey = getStateKeyForFileKey(key)!;
  const state: MultipartState = {
    id,
    key,
    uploadId: mpu.uploadId,
    ownerId,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };
  await env.BUCKET.put(stateKey, JSON.stringify(state), {
    customMetadata: {
      type: "mpu_state",
      expiresAt: expiresAt.toISOString(),
    },
    httpMetadata: { contentType: "application/json" },
  });

  return Response.json({
    id,
    key,
    uploadId: mpu.uploadId,
  });
}

export async function handleMpuUploadPart(
  request: Request,
  env: Env,
  url: URL,
  ownerId: string,
): Promise<Response> {
  const key = url.searchParams.get("key");
  const uploadId = url.searchParams.get("uploadId");
  const partNumberStr = url.searchParams.get("partNumber");

  if (!key || !uploadId || !partNumberStr) {
    return Response.json(
      { error: "Missing key, uploadId, or partNumber" },
      { status: 400 },
    );
  }

  const partNumber = parseInt(partNumberStr, 10);
  if (!Number.isInteger(partNumber) || partNumber < 1 || partNumber > 10000) {
    return Response.json({ error: "Invalid partNumber" }, { status: 400 });
  }

  const state = await loadMultipartState(env, key);
  if (!state) {
    return Response.json({ error: "Multipart upload not found" }, { status: 404 });
  }
  if (state.ownerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  if (state.uploadId !== uploadId) {
    return Response.json({ error: "Upload ID mismatch" }, { status: 400 });
  }

  if (!request.body) {
    return Response.json({ error: "Request body required" }, { status: 400 });
  }

  const mpu = env.BUCKET.resumeMultipartUpload(key, uploadId);

  const part = await mpu.uploadPart(partNumber, request.body);

  return Response.json({
    partNumber: part.partNumber,
    etag: part.etag,
  });
}

export async function handleMpuComplete(
  request: Request,
  env: Env,
  url: URL,
  ownerId: string,
): Promise<Response> {
  const body = await safeJsonParse<{
    key: string;
    uploadId: string;
    id: string;
    filename: string;
    parts: { partNumber: number; etag: string }[];
  }>(request);
  if (!body || !Array.isArray(body.parts) || !body.key || !body.uploadId || !body.id) {
    return Response.json({ error: "Invalid multipart complete request" }, { status: 400 });
  }
  if (!ID_RE.test(body.id)) {
    return Response.json({ error: "Invalid id" }, { status: 400 });
  }
  if (body.filename) body.filename = body.filename.slice(0, 255);

  const state = await loadMultipartState(env, body.key);
  if (!state) {
    return Response.json({ error: "Multipart upload not found" }, { status: 404 });
  }
  if (state.ownerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  if (state.uploadId !== body.uploadId || state.id !== body.id) {
    return Response.json({ error: "Multipart state mismatch" }, { status: 400 });
  }

  const mpu = env.BUCKET.resumeMultipartUpload(body.key, body.uploadId);
  await mpu.complete(body.parts);
  await deleteMultipartState(env, body.key);

  const encodedFilename = encodeURIComponent(body.filename || "download");
  const baseUrl = url.origin;

  // Read back the object to get expiresAt from metadata
  const obj = await env.BUCKET.head(body.key);
  const expiresAt = obj?.customMetadata?.expiresAt || "";

  return Response.json({
    id: body.id,
    url: `${baseUrl}/f/${body.id}`,
    directUrl: `${baseUrl}/d/${body.id}/${encodedFilename}`,
    expiresAt,
  });
}

export async function handleMpuAbort(
  request: Request,
  env: Env,
  ownerId: string,
): Promise<Response> {
  const body = await safeJsonParse<{
    key: string;
    uploadId: string;
  }>(request);
  if (!body?.key || !body?.uploadId) {
    return Response.json({ error: "Invalid multipart abort request" }, { status: 400 });
  }

  const state = await loadMultipartState(env, body.key);
  if (!state) {
    return Response.json({ error: "Multipart upload not found" }, { status: 404 });
  }
  if (state.ownerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  if (state.uploadId !== body.uploadId) {
    return Response.json({ error: "Upload ID mismatch" }, { status: 400 });
  }

  const mpu = env.BUCKET.resumeMultipartUpload(body.key, body.uploadId);
  await mpu.abort();
  await deleteMultipartState(env, body.key);

  return Response.json({ ok: true });
}

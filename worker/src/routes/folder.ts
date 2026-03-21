import { Env, FolderManifest, FolderManifestEntry } from "../types";
import { generateId } from "../id";
import { lookupMime } from "../mime";

const MAX_FILES_PER_FOLDER = 1000;
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB per single-request file
const DEFAULT_EXPIRE_HOURS = 24;
const MAX_EXPIRE_HOURS = 7 * 24;

const RESERVED_PATHS = new Set(["_manifest.json"]);
const ID_RE = /^[A-Za-z0-9]{16}$/;
const MAX_PATH_LENGTH = 512;

function isValidPath(path: string): boolean {
  if (!path || path.length > MAX_PATH_LENGTH || path.includes("\0") || path.includes("\\") || path.startsWith("/") || path.includes("..")) {
    return false;
  }
  if (RESERVED_PATHS.has(path)) {
    return false;
  }
  return true;
}

async function safeJsonParse<T>(request: Request): Promise<T | null> {
  try {
    return await request.json<T>();
  } catch {
    return null;
  }
}

export async function handleFolderCreate(
  request: Request,
  env: Env,
  url: URL,
  ownerId: string,
): Promise<Response> {
  const body = await safeJsonParse<{ expireHours?: number }>(request);
  if (!body) {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }
  const expireHours = Math.min(
    Math.max((body.expireHours ?? DEFAULT_EXPIRE_HOURS) || DEFAULT_EXPIRE_HOURS, 1),
    MAX_EXPIRE_HOURS,
  );

  const id = generateId();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expireHours * 60 * 60 * 1000);

  // Write an initial empty manifest to reserve the ID
  const manifest: FolderManifest = {
    type: "folder",
    fileCount: 0,
    totalSize: 0,
    uploadedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    files: [],
  };

  await env.BUCKET.put(`files/${id}/_manifest.json`, JSON.stringify(manifest), {
    customMetadata: {
      type: "folder",
      ownerId,
      uploadedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    },
    httpMetadata: { contentType: "application/json" },
  });

  return Response.json({ id, expiresAt: expiresAt.toISOString() });
}

export async function handleFolderUpload(
  request: Request,
  env: Env,
  url: URL,
  ownerId: string,
): Promise<Response> {
  const id = url.searchParams.get("id");
  const path = url.searchParams.get("path");

  if (!id || !path) {
    return Response.json({ error: "Missing id or path parameter" }, { status: 400 });
  }

  if (!ID_RE.test(id)) {
    return Response.json({ error: "Invalid id" }, { status: 400 });
  }

  if (!isValidPath(path)) {
    return Response.json({ error: "Invalid file path" }, { status: 400 });
  }

  // Verify manifest exists
  const manifestObj = await env.BUCKET.get(`files/${id}/_manifest.json`);
  if (!manifestObj) {
    return Response.json({ error: "Folder not found" }, { status: 404 });
  }
  const manifestOwnerId = manifestObj.customMetadata?.ownerId;
  if (!manifestOwnerId || manifestOwnerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const manifest: FolderManifest = await manifestObj.json();
  if (manifest.fileCount >= MAX_FILES_PER_FOLDER) {
    return Response.json({ error: `Maximum ${MAX_FILES_PER_FOLDER} files per folder` }, { status: 400 });
  }

  const contentLengthHeader = request.headers.get("content-length");
  const contentLength = Number.parseInt(contentLengthHeader || "", 10);
  if (!contentLengthHeader || !Number.isFinite(contentLength) || contentLength <= 0) {
    return Response.json({ error: "Content-Length required" }, { status: 400 });
  }
  if (contentLength > MAX_FILE_SIZE) {
    return Response.json({ error: "File too large (max 100MB per file)" }, { status: 400 });
  }

  const contentType = lookupMime(path);
  const key = `files/${id}/${path}`;

  await env.BUCKET.put(key, request.body, {
    customMetadata: {
      folderId: id,
      expiresAt: manifest.expiresAt,
    },
    httpMetadata: { contentType },
  });

  // Update manifest
  manifest.files.push({ path, size: contentLength, contentType });
  manifest.fileCount = manifest.files.length;
  manifest.totalSize += contentLength;

  await env.BUCKET.put(`files/${id}/_manifest.json`, JSON.stringify(manifest), {
    customMetadata: {
      type: "folder",
      ownerId: manifestOwnerId,
      uploadedAt: manifest.uploadedAt,
      expiresAt: manifest.expiresAt,
    },
    httpMetadata: { contentType: "application/json" },
  });

  return Response.json({ ok: true, path, size: contentLength });
}

export async function handleFolderComplete(
  request: Request,
  env: Env,
  url: URL,
  ownerId: string,
): Promise<Response> {
  const body = await safeJsonParse<{ id: string }>(request);
  if (!body) {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }
  const { id } = body;

  if (!id) {
    return Response.json({ error: "Missing id" }, { status: 400 });
  }

  if (!ID_RE.test(id)) {
    return Response.json({ error: "Invalid id" }, { status: 400 });
  }

  const manifestObj = await env.BUCKET.get(`files/${id}/_manifest.json`);
  if (!manifestObj) {
    return Response.json({ error: "Folder not found" }, { status: 404 });
  }
  const manifestOwnerId = manifestObj.customMetadata?.ownerId;
  if (!manifestOwnerId || manifestOwnerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const manifest: FolderManifest = await manifestObj.json();

  return Response.json({
    id,
    url: `${url.origin}/f/${id}/`,
    fileCount: manifest.fileCount,
    totalSize: manifest.totalSize,
    expiresAt: manifest.expiresAt,
  });
}

// --- Folder multipart upload (for files >100MB within a folder) ---

async function validateFolderOwnership(
  env: Env,
  folderId: string,
  ownerId: string,
): Promise<{ manifest: FolderManifest; manifestOwnerId: string } | Response> {
  if (!ID_RE.test(folderId)) {
    return Response.json({ error: "Invalid folder id" }, { status: 400 });
  }
  const manifestObj = await env.BUCKET.get(`files/${folderId}/_manifest.json`);
  if (!manifestObj) {
    return Response.json({ error: "Folder not found" }, { status: 404 });
  }
  const manifestOwnerId = manifestObj.customMetadata?.ownerId;
  if (!manifestOwnerId || manifestOwnerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  const manifest: FolderManifest = await manifestObj.json();
  return { manifest, manifestOwnerId };
}

export async function handleFolderMpuCreate(
  request: Request,
  env: Env,
  url: URL,
  ownerId: string,
): Promise<Response> {
  const body = await safeJsonParse<{ folderId: string; path: string }>(request);
  if (!body?.folderId || !body?.path) {
    return Response.json({ error: "Missing folderId or path" }, { status: 400 });
  }

  if (!isValidPath(body.path)) {
    return Response.json({ error: "Invalid file path" }, { status: 400 });
  }

  const result = await validateFolderOwnership(env, body.folderId, ownerId);
  if (result instanceof Response) return result;

  const contentType = lookupMime(body.path);
  const key = `files/${body.folderId}/${body.path}`;

  const mpu = await env.BUCKET.createMultipartUpload(key, {
    customMetadata: {
      folderId: body.folderId,
      expiresAt: result.manifest.expiresAt,
    },
    httpMetadata: { contentType },
  });

  return Response.json({
    key,
    uploadId: mpu.uploadId,
  });
}

export async function handleFolderMpuUploadPart(
  request: Request,
  env: Env,
  url: URL,
  ownerId: string,
): Promise<Response> {
  const folderId = url.searchParams.get("folderId");
  const key = url.searchParams.get("key");
  const uploadId = url.searchParams.get("uploadId");
  const partNumberStr = url.searchParams.get("partNumber");

  if (!folderId || !key || !uploadId || !partNumberStr) {
    return Response.json({ error: "Missing folderId, key, uploadId, or partNumber" }, { status: 400 });
  }

  const partNumber = parseInt(partNumberStr, 10);
  if (!Number.isInteger(partNumber) || partNumber < 1 || partNumber > 10000) {
    return Response.json({ error: "Invalid partNumber" }, { status: 400 });
  }

  // Validate key belongs to this folder
  if (!key.startsWith(`files/${folderId}/`)) {
    return Response.json({ error: "Key does not match folder" }, { status: 400 });
  }

  const result = await validateFolderOwnership(env, folderId, ownerId);
  if (result instanceof Response) return result;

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

export async function handleFolderMpuComplete(
  request: Request,
  env: Env,
  url: URL,
  ownerId: string,
): Promise<Response> {
  const body = await safeJsonParse<{
    folderId: string;
    path: string;
    key: string;
    uploadId: string;
    parts: { partNumber: number; etag: string }[];
    size: number;
  }>(request);

  if (!body?.folderId || !body?.path || !body?.key || !body?.uploadId || !Array.isArray(body?.parts)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!isValidPath(body.path)) {
    return Response.json({ error: "Invalid file path" }, { status: 400 });
  }

  if (!body.key.startsWith(`files/${body.folderId}/`)) {
    return Response.json({ error: "Key does not match folder" }, { status: 400 });
  }

  const result = await validateFolderOwnership(env, body.folderId, ownerId);
  if (result instanceof Response) return result;

  const { manifest, manifestOwnerId } = result;

  // Complete the R2 multipart upload
  const mpu = env.BUCKET.resumeMultipartUpload(body.key, body.uploadId);
  await mpu.complete(body.parts);

  // Update manifest
  const contentType = lookupMime(body.path);
  const size = body.size || 0;
  manifest.files.push({ path: body.path, size, contentType });
  manifest.fileCount = manifest.files.length;
  manifest.totalSize += size;

  await env.BUCKET.put(`files/${body.folderId}/_manifest.json`, JSON.stringify(manifest), {
    customMetadata: {
      type: "folder",
      ownerId: manifestOwnerId,
      uploadedAt: manifest.uploadedAt,
      expiresAt: manifest.expiresAt,
    },
    httpMetadata: { contentType: "application/json" },
  });

  return Response.json({ ok: true, path: body.path, size });
}

import { Env, FileMetadata } from "../types";
import { generateId } from "../id";

const MAX_SIMPLE_UPLOAD = 100 * 1024 * 1024; // 100MB
const DEFAULT_EXPIRE_HOURS = 24;
const MAX_EXPIRE_HOURS = 7 * 24; // 7 days

export async function handleUpload(
  request: Request,
  env: Env,
  url: URL,
): Promise<Response> {
  const contentLength = parseInt(request.headers.get("content-length") || "0", 10);
  if (contentLength <= 0 || contentLength > MAX_SIMPLE_UPLOAD) {
    return Response.json(
      { error: "Content-Length required, max 100MB for simple upload" },
      { status: 400 },
    );
  }

  const rawFilename = request.headers.get("x-filename") || "upload";
  const filename = rawFilename.slice(0, 255);
  const contentType = (request.headers.get("x-content-type") || "application/octet-stream").slice(0, 255);
  const expireHours = Math.min(
    Math.max(parseInt(request.headers.get("x-expire-hours") || String(DEFAULT_EXPIRE_HOURS), 10) || DEFAULT_EXPIRE_HOURS, 1),
    MAX_EXPIRE_HOURS,
  );

  const id = generateId();
  const key = `files/${id}`;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expireHours * 60 * 60 * 1000);

  const metadata: FileMetadata = {
    filename,
    contentType,
    uploadedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    size: String(contentLength),
  };

  await env.BUCKET.put(key, request.body, {
    customMetadata: metadata,
    httpMetadata: { contentType },
  });

  const encodedFilename = encodeURIComponent(filename);
  const baseUrl = url.origin;

  return Response.json({
    id,
    url: `${baseUrl}/f/${id}`,
    directUrl: `${baseUrl}/d/${id}/${encodedFilename}`,
    expiresAt: expiresAt.toISOString(),
  });
}

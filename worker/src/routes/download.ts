import { Env, FileMetadata } from "../types";
import { encodeRFC5987, sanitizeFilename } from "../filename";

export async function handleDownload(
  id: string,
  env: Env,
): Promise<Response> {
  const key = `files/${id}`;
  const object = await env.BUCKET.get(key);

  if (!object) {
    return Response.json({ error: "File not found" }, { status: 404 });
  }

  const meta = object.customMetadata as unknown as FileMetadata;

  // Check expiry
  if (meta.expiresAt && new Date(meta.expiresAt) < new Date()) {
    await env.BUCKET.delete(key);
    return Response.json({ error: "File has expired" }, { status: 410 });
  }

  const filename = meta.filename || "download";
  const contentType = meta.contentType || "application/octet-stream";
  const safeFilename = sanitizeFilename(filename);
  const encodedUtf8Filename = encodeRFC5987(filename);

  return new Response(object.body, {
    headers: {
      "content-type": contentType,
      "content-disposition": `attachment; filename="${safeFilename}"; filename*=UTF-8''${encodedUtf8Filename}`,
      "content-length": meta.size || String(object.size),
      "x-content-type-options": "nosniff",
    },
  });
}

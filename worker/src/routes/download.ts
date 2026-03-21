import { Env, FileMetadata } from "../types";
import { encodeRFC5987, sanitizeFilename } from "../filename";

const INLINE_HEADERS: Record<string, string> = {
  "content-security-policy": "sandbox allow-same-origin; default-src 'none'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'unsafe-inline'; font-src data:; frame-ancestors 'self'; base-uri 'none'",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
};

export async function handleDownload(
  request: Request,
  id: string,
  env: Env,
): Promise<Response> {
  const key = `files/${id}`;
  const object = await env.BUCKET.get(key);

  if (!object) {
    return Response.json({ error: "File not found" }, { status: 404 });
  }

  const meta = object.customMetadata as unknown as FileMetadata;

  if (meta.expiresAt && new Date(meta.expiresAt) < new Date()) {
    await env.BUCKET.delete(key);
    return Response.json({ error: "File has expired" }, { status: 410 });
  }

  const filename = meta.filename || "download";
  const contentType = meta.contentType || "application/octet-stream";
  const safeFilename = sanitizeFilename(filename);
  const encodedUtf8Filename = encodeRFC5987(filename);
  const url = new URL(request.url);
  const mode = url.searchParams.has("download") ? "attachment" : url.searchParams.has("inline") ? "inline" : "attachment";

  const headers = new Headers({
    "content-type": contentType,
    "content-disposition": `${mode}; filename="${safeFilename}"; filename*=UTF-8''${encodedUtf8Filename}`,
    "content-length": meta.size || String(object.size),
    "x-content-type-options": "nosniff",
  });

  if (mode === "inline") {
    for (const [name, value] of Object.entries(INLINE_HEADERS)) {
      headers.set(name, value);
    }
  }

  return new Response(object.body, { headers });
}

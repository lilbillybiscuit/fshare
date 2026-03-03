import { Env, FileMetadata, FolderManifest } from "../types";
import { landingPageHtml, folderLandingPageHtml } from "../html";

const LANDING_HEADERS: Record<string, string> = {
  "content-type": "text/html;charset=UTF-8",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
};

export async function handleLanding(
  id: string,
  env: Env,
): Promise<Response> {
  // Check for folder manifest first
  const manifestObj = await env.BUCKET.get(`files/${id}/_manifest.json`);
  if (manifestObj) {
    const manifest: FolderManifest = await manifestObj.json();

    if (new Date(manifest.expiresAt) < new Date()) {
      return Response.json({ error: "Folder has expired" }, { status: 410 });
    }

    // If folder has index.html, redirect to /f/{id}/ (trailing slash)
    const hasIndex = manifest.files.some((f) => f.path === "index.html");
    if (hasIndex) {
      return new Response(null, {
        status: 302,
        headers: { location: `/f/${id}/` },
      });
    }

    const html = folderLandingPageHtml(id, manifest);
    return new Response(html, { headers: LANDING_HEADERS });
  }

  // Regular file landing
  const key = `files/${id}`;
  const object = await env.BUCKET.head(key);

  if (!object) {
    return Response.json({ error: "File not found" }, { status: 404 });
  }

  const meta = object.customMetadata as unknown as FileMetadata;

  // Check expiry
  if (meta.expiresAt && new Date(meta.expiresAt) < new Date()) {
    await env.BUCKET.delete(key);
    return Response.json({ error: "File has expired" }, { status: 410 });
  }

  const encodedFilename = encodeURIComponent(meta.filename);
  const downloadUrl = `/d/${id}/${encodedFilename}`;

  const html = landingPageHtml(
    meta.filename,
    meta.size,
    meta.uploadedAt,
    downloadUrl,
  );

  return new Response(html, { headers: LANDING_HEADERS });
}

import { Env, FileMetadata, FolderManifest } from "../types";
import { landingPageHtml, folderLandingPageHtml, folderFilePreviewPageHtml } from "../html";

const LANDING_HEADERS: Record<string, string> = {
  "content-type": "text/html;charset=UTF-8",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' blob:; frame-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
};

const PREVIEW_PAGE_HEADERS: Record<string, string> = {
  "content-type": "text/html;charset=UTF-8",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; img-src 'self' data: blob:; media-src 'self' blob:; frame-src 'self' blob:; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'none'",
};

function isValidFolderPath(path: string): boolean {
  return !!path && path.length <= 512 && !path.includes("\0") && !path.includes("..") && !path.includes("\\") && !path.startsWith("/") && path !== "_manifest.json";
}

function previewPageResponse(
  path: string,
  size: number,
  contentType: string,
  previewUrl: string,
  downloadUrl: string,
  backUrl: string,
): Response {
  const html = folderFilePreviewPageHtml(path, size, contentType, previewUrl, downloadUrl, backUrl);
  return new Response(html, { headers: PREVIEW_PAGE_HEADERS });
}

export async function handleFolderFilePreview(
  id: string,
  subpath: string,
  env: Env,
): Promise<Response> {
  let decodedSubpath: string;
  try {
    decodedSubpath = decodeURIComponent(subpath);
  } catch {
    return Response.json({ error: "Invalid path encoding" }, { status: 400 });
  }

  if (!isValidFolderPath(decodedSubpath)) {
    return Response.json({ error: "Invalid path" }, { status: 400 });
  }

  const manifestObj = await env.BUCKET.get(`files/${id}/_manifest.json`);
  if (!manifestObj) {
    return Response.json({ error: "Folder not found" }, { status: 404 });
  }

  const manifest: FolderManifest = await manifestObj.json();
  if (new Date(manifest.expiresAt) < new Date()) {
    return Response.json({ error: "Folder has expired" }, { status: 410 });
  }

  const entry = manifest.files.find((file) => file.path === decodedSubpath);
  if (!entry) {
    return Response.json({ error: "File not found" }, { status: 404 });
  }

  const encodedPath = decodedSubpath.split("/").map(encodeURIComponent).join("/");
  return previewPageResponse(
    decodedSubpath,
    entry.size,
    entry.contentType,
    `/f/${id}/${encodedPath}?inline=1`,
    `/f/${id}/${encodedPath}?download=1`,
    `/f/${id}`,
  );
}

export async function handleLanding(
  id: string,
  env: Env,
): Promise<Response> {
  const manifestObj = await env.BUCKET.get(`files/${id}/_manifest.json`);
  if (manifestObj) {
    const manifest: FolderManifest = await manifestObj.json();

    if (new Date(manifest.expiresAt) < new Date()) {
      return Response.json({ error: "Folder has expired" }, { status: 410 });
    }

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

  const key = `files/${id}`;
  const object = await env.BUCKET.head(key);

  if (!object) {
    return Response.json({ error: "File not found" }, { status: 404 });
  }

  const meta = object.customMetadata as unknown as FileMetadata;

  if (meta.expiresAt && new Date(meta.expiresAt) < new Date()) {
    await env.BUCKET.delete(key);
    return Response.json({ error: "File has expired" }, { status: 410 });
  }

  const encodedFilename = encodeURIComponent(meta.filename);
  const html = landingPageHtml(
    meta.filename,
    meta.size || String(object.size),
    meta.uploadedAt,
    meta.contentType || "application/octet-stream",
    `/d/${id}/${encodedFilename}?download=1`,
    `/d/${id}/${encodedFilename}?inline=1`,
  );

  return new Response(html, { headers: LANDING_HEADERS });
}

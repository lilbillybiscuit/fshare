import { Env, FolderManifest } from "../types";
import { lookupMime } from "../mime";
import { folderLandingPageHtml } from "../html";

const SECURITY_HEADERS: Record<string, string> = {
  // Uploaded content is untrusted. Sandbox pages and disable script execution.
  "Content-Security-Policy": [
    "sandbox",
    "default-src 'none'",
    "img-src 'self' data: blob:",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "media-src 'self'",
    "connect-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join("; "),
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

function isValidSubpath(subpath: string): boolean {
  if (!subpath || subpath.length > 512 || subpath.includes("\0") || subpath.includes("..") || subpath.includes("\\") || subpath.startsWith("/")) {
    return false;
  }
  if (subpath === "_manifest.json") {
    return false;
  }
  return true;
}

export async function handleFolderServe(
  id: string,
  subpath: string,
  env: Env,
): Promise<Response> {
  // First check manifest exists and isn't expired
  const manifestObj = await env.BUCKET.get(`files/${id}/_manifest.json`);
  if (!manifestObj) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const manifest: FolderManifest = await manifestObj.json();

  // Check expiry
  if (new Date(manifest.expiresAt) < new Date()) {
    return Response.json({ error: "Folder has expired" }, { status: 410 });
  }

  // No subpath or root → serve index.html or directory listing
  if (!subpath || subpath === "" || subpath === "/") {
    const indexObj = await env.BUCKET.get(`files/${id}/index.html`);
    if (indexObj) {
      return new Response(indexObj.body, {
        headers: {
          "content-type": "text/html;charset=UTF-8",
          ...SECURITY_HEADERS,
        },
      });
    }

    // Directory listing — no sandbox so links are navigable
    const html = folderLandingPageHtml(id, manifest);
    return new Response(html, {
      headers: {
        "content-type": "text/html;charset=UTF-8",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
      },
    });
  }

  // Validate subpath
  if (!isValidSubpath(subpath)) {
    return Response.json({ error: "Invalid path" }, { status: 400 });
  }

  const key = `files/${id}/${subpath}`;
  const object = await env.BUCKET.get(key);

  if (!object) {
    return Response.json({ error: "File not found" }, { status: 404 });
  }

  const contentType = lookupMime(subpath);

  return new Response(object.body, {
    headers: {
      "content-type": contentType,
      "content-length": String(object.size),
      ...SECURITY_HEADERS,
    },
  });
}

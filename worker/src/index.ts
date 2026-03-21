import { Env } from "./types";
import { handleUpload } from "./routes/upload";
import { handleMpuCreate, handleMpuUploadPart, handleMpuComplete, handleMpuAbort } from "./routes/multipart";
import { handleDownload } from "./routes/download";
import { handleLanding, handleFolderFilePreview } from "./routes/landing";
import { handleFolderCreate, handleFolderUpload, handleFolderComplete, handleFolderMpuCreate, handleFolderMpuUploadPart, handleFolderMpuComplete } from "./routes/folder";
import { handleFolderServe } from "./routes/folder-serve";
import { requireAuth } from "./auth";
import { cleanupExpiredFiles, cleanupAbandonedMultipartUploads } from "./cleanup";
import { homepageHtml } from "./homepage";
import { uploadPageHtml } from "./pages/upload";
import installScript from "./install-script.txt";
import { encodeRFC5987, sanitizeFilename } from "./filename";

const AUTH_LOGIN_URL = "https://auth.lilbillbiscuit.com/auth/login";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    try {
      // Health check
      if (method === "GET" && path === "/health") {
        return Response.json({ status: "ok" });
      }

      // Redirect old auth routes to the centralized auth service
      if (path.startsWith("/auth/")) {
        const authUrl = new URL(path, "https://auth.lilbillbiscuit.com");
        authUrl.search = url.search;
        return Response.redirect(authUrl.toString(), 302);
      }

      // Upload page (browser, cookie auth)
      if (method === "GET" && path === "/upload") {
        const auth = await requireAuth(request, { allowCookie: true });
        if (auth instanceof Response) {
          const loginUrl = `${AUTH_LOGIN_URL}?next=${encodeURIComponent(url.origin + "/upload")}`;
          return new Response(null, {
            status: 302,
            headers: { location: loginUrl },
          });
        }
        return new Response(uploadPageHtml(auth.email, `/auth/logout?next=${encodeURIComponent(url.origin + "/")}`), {
          headers: {
            "content-type": "text/html;charset=UTF-8",
            "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
            "x-content-type-options": "nosniff",
            "x-frame-options": "DENY",
            "referrer-policy": "same-origin",
          },
        });
      }

      const cookieAuth = { allowCookie: true };

      // Simple upload (auth required)
      if (method === "POST" && path === "/upload") {
        const auth = await requireAuth(request, cookieAuth);
        if (auth instanceof Response) return auth;
        return handleUpload(request, env, url);
      }

      // Multipart upload routes (auth required)
      if (method === "POST" && path === "/mpu/create") {
        const auth = await requireAuth(request, cookieAuth);
        if (auth instanceof Response) return auth;
        return handleMpuCreate(request, env, url, auth.id);
      }
      if (method === "PUT" && path === "/mpu/upload") {
        const auth = await requireAuth(request, cookieAuth);
        if (auth instanceof Response) return auth;
        return handleMpuUploadPart(request, env, url, auth.id);
      }
      if (method === "POST" && path === "/mpu/complete") {
        const auth = await requireAuth(request, cookieAuth);
        if (auth instanceof Response) return auth;
        return handleMpuComplete(request, env, url, auth.id);
      }
      if (method === "POST" && path === "/mpu/abort") {
        const auth = await requireAuth(request, cookieAuth);
        if (auth instanceof Response) return auth;
        return handleMpuAbort(request, env, auth.id);
      }

      // Folder API routes (auth required)
      if (method === "POST" && path === "/folder/create") {
        const auth = await requireAuth(request, cookieAuth);
        if (auth instanceof Response) return auth;
        return handleFolderCreate(request, env, url, auth.id);
      }
      if (method === "PUT" && path === "/folder/upload") {
        const auth = await requireAuth(request, cookieAuth);
        if (auth instanceof Response) return auth;
        return handleFolderUpload(request, env, url, auth.id);
      }
      if (method === "POST" && path === "/folder/complete") {
        const auth = await requireAuth(request, cookieAuth);
        if (auth instanceof Response) return auth;
        return handleFolderComplete(request, env, url, auth.id);
      }
      if (method === "POST" && path === "/folder/mpu/create") {
        const auth = await requireAuth(request, cookieAuth);
        if (auth instanceof Response) return auth;
        return handleFolderMpuCreate(request, env, url, auth.id);
      }
      if (method === "PUT" && path === "/folder/mpu/upload") {
        const auth = await requireAuth(request, cookieAuth);
        if (auth instanceof Response) return auth;
        return handleFolderMpuUploadPart(request, env, url, auth.id);
      }
      if (method === "POST" && path === "/folder/mpu/complete") {
        const auth = await requireAuth(request, cookieAuth);
        if (auth instanceof Response) return auth;
        return handleFolderMpuComplete(request, env, url, auth.id);
      }

      // Folder file preview: /p/{id}/{path...} (public)
      const folderPreviewMatch = path.match(/^\/p\/([A-Za-z0-9]{16})\/(.*)$/);
      if (method === "GET" && folderPreviewMatch) {
        return handleFolderFilePreview(folderPreviewMatch[1], folderPreviewMatch[2], env);
      }

      // Download: /d/{id}/{filename} (public)
      const downloadMatch = path.match(/^\/d\/([A-Za-z0-9]{16})\/.+$/);
      if ((method === "GET" || method === "HEAD") && downloadMatch) {
        return handleDownload(request, downloadMatch[1], env);
      }

      // Folder serve: /f/{id}/{path...} (public)
      const folderServeMatch = path.match(/^\/f\/([A-Za-z0-9]{16})\/(.*)$/);
      if (method === "GET" && folderServeMatch) {
        return handleFolderServe(request, folderServeMatch[1], folderServeMatch[2], env);
      }

      // Landing page: /f/{id} (public)
      const landingMatch = path.match(/^\/f\/([A-Za-z0-9]{16})$/);
      if (method === "GET" && landingMatch) {
        return handleLanding(landingMatch[1], env);
      }

      // Release binary downloads: /releases/{filename} (public)
      const releaseMatch = path.match(/^\/releases\/(fshare-[A-Za-z0-9._-]+)$/);
      if (method === "GET" && releaseMatch) {
        const key = `releases/${releaseMatch[1]}`;
        const object = await env.BUCKET.get(key);
        if (!object) {
          return Response.json({ error: "Release not found" }, { status: 404 });
        }
        const filename = releaseMatch[1];
        const safeFilename = sanitizeFilename(filename);
        const encodedUtf8Filename = encodeRFC5987(filename);
        return new Response(object.body, {
          headers: {
            "content-type": "application/octet-stream",
            "content-disposition": `attachment; filename="${safeFilename}"; filename*=UTF-8''${encodedUtf8Filename}`,
            "content-length": String(object.size),
            "cache-control": "public, max-age=3600",
            "x-content-type-options": "nosniff",
          },
        });
      }

      // Install script (public)
      if (method === "GET" && path === "/install.sh") {
        return new Response(installScript, {
          headers: { "content-type": "text/plain; charset=utf-8" },
        });
      }

      // Homepage (public)
      if (method === "GET" && path === "/") {
        return new Response(homepageHtml(url.origin), {
          headers: { "content-type": "text/html;charset=UTF-8" },
        });
      }

      return Response.json({ error: "Not found" }, { status: 404 });
    } catch (err) {
      console.error("Unhandled error:", err);
      return Response.json({ error: "Internal server error" }, { status: 500 });
    }
  },

  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(
      Promise.all([
        cleanupExpiredFiles(env).then((count) => {
          console.log(`Cleanup: deleted ${count} expired files`);
        }),
        cleanupAbandonedMultipartUploads(env).then((count) => {
          console.log(`Cleanup: aborted ${count} abandoned multipart uploads`);
        }),
      ]),
    );
  },
} satisfies ExportedHandler<Env>;

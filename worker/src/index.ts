import { Env } from "./types";
import { handleUpload } from "./routes/upload";
import { handleMpuCreate, handleMpuUploadPart, handleMpuComplete, handleMpuAbort } from "./routes/multipart";
import { handleDownload } from "./routes/download";
import { handleLanding } from "./routes/landing";
import { handleFolderCreate, handleFolderUpload, handleFolderComplete, handleFolderMpuCreate, handleFolderMpuUploadPart, handleFolderMpuComplete } from "./routes/folder";
import { handleFolderServe } from "./routes/folder-serve";
import { handleAuthRoutes } from "./routes/auth";
import { requireAuth } from "./auth/middleware";
import { cleanupExpiredFiles, cleanupExpiredAuth, cleanupAbandonedMultipartUploads } from "./cleanup";
import { homepageHtml } from "./homepage";
import installScript from "./install-script.txt";
import { encodeRFC5987, sanitizeFilename } from "./filename";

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

      // Auth routes
      if (path.startsWith("/auth/")) {
        const authResponse = await handleAuthRoutes(request, env, url);
        if (authResponse) return authResponse;
      }

      // Simple upload (auth required)
      if (method === "POST" && path === "/upload") {
        const auth = await requireAuth(request, env);
        if (auth instanceof Response) return auth;
        return handleUpload(request, env, url);
      }

      // Multipart upload routes (auth required)
      if (method === "POST" && path === "/mpu/create") {
        const auth = await requireAuth(request, env);
        if (auth instanceof Response) return auth;
        return handleMpuCreate(request, env, url, auth.id);
      }
      if (method === "PUT" && path === "/mpu/upload") {
        const auth = await requireAuth(request, env);
        if (auth instanceof Response) return auth;
        return handleMpuUploadPart(request, env, url, auth.id);
      }
      if (method === "POST" && path === "/mpu/complete") {
        const auth = await requireAuth(request, env);
        if (auth instanceof Response) return auth;
        return handleMpuComplete(request, env, url, auth.id);
      }
      if (method === "POST" && path === "/mpu/abort") {
        const auth = await requireAuth(request, env);
        if (auth instanceof Response) return auth;
        return handleMpuAbort(request, env, auth.id);
      }

      // Folder API routes (auth required)
      if (method === "POST" && path === "/folder/create") {
        const auth = await requireAuth(request, env);
        if (auth instanceof Response) return auth;
        return handleFolderCreate(request, env, url, auth.id);
      }
      if (method === "PUT" && path === "/folder/upload") {
        const auth = await requireAuth(request, env);
        if (auth instanceof Response) return auth;
        return handleFolderUpload(request, env, url, auth.id);
      }
      if (method === "POST" && path === "/folder/complete") {
        const auth = await requireAuth(request, env);
        if (auth instanceof Response) return auth;
        return handleFolderComplete(request, env, url, auth.id);
      }
      if (method === "POST" && path === "/folder/mpu/create") {
        const auth = await requireAuth(request, env);
        if (auth instanceof Response) return auth;
        return handleFolderMpuCreate(request, env, url, auth.id);
      }
      if (method === "PUT" && path === "/folder/mpu/upload") {
        const auth = await requireAuth(request, env);
        if (auth instanceof Response) return auth;
        return handleFolderMpuUploadPart(request, env, url, auth.id);
      }
      if (method === "POST" && path === "/folder/mpu/complete") {
        const auth = await requireAuth(request, env);
        if (auth instanceof Response) return auth;
        return handleFolderMpuComplete(request, env, url, auth.id);
      }

      // Download: /d/{id}/{filename} (public)
      const downloadMatch = path.match(/^\/d\/([A-Za-z0-9]{16})\/.+$/);
      if ((method === "GET" || method === "HEAD") && downloadMatch) {
        return handleDownload(downloadMatch[1], env);
      }

      // Folder serve: /f/{id}/{path...} (public)
      const folderServeMatch = path.match(/^\/f\/([A-Za-z0-9]{16})\/(.*)$/);
      if (method === "GET" && folderServeMatch) {
        return handleFolderServe(folderServeMatch[1], folderServeMatch[2], env);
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
        cleanupExpiredAuth(env).then((counts) => {
          console.log(`Cleanup: deleted ${counts.sessions} expired sessions, ${counts.deviceCodes} expired device codes, ${counts.rateLimits} stale rate-limit rows`);
        }),
        cleanupAbandonedMultipartUploads(env).then((count) => {
          console.log(`Cleanup: aborted ${count} abandoned multipart uploads`);
        }),
      ]),
    );
  },
} satisfies ExportedHandler<Env>;

import { Env, FolderManifest } from "./types";

export async function cleanupAbandonedMultipartUploads(env: Env): Promise<number> {
  let cleaned = 0;
  let cursor: string | undefined;
  const now = new Date();
  // Consider any MPU state older than 24 hours as abandoned
  const staleThreshold = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  do {
    const listed = await env.BUCKET.list({
      prefix: "files/",
      cursor,
      limit: 500,
    });

    for (const object of listed.objects) {
      if (!object.key.endsWith(".__mpu_state.json")) continue;
      if (!object.customMetadata?.type || object.customMetadata.type !== "mpu_state") continue;

      // Clean up if expired or stale (created > 24h ago)
      const expiresAt = object.customMetadata.expiresAt;
      const isExpired = expiresAt && new Date(expiresAt) < now;
      const isStale = object.uploaded < staleThreshold;

      if (!isExpired && !isStale) continue;

      try {
        const stateObj = await env.BUCKET.get(object.key);
        if (stateObj) {
          const state = await stateObj.json<{
            key: string;
            uploadId: string;
          }>();
          // Abort the R2 multipart upload (ignores errors if already aborted/completed)
          try {
            const mpu = env.BUCKET.resumeMultipartUpload(state.key, state.uploadId);
            await mpu.abort();
          } catch {
            // Already completed or aborted — fine
          }
        }
      } catch {
        // State file unreadable — delete it anyway
      }

      await env.BUCKET.delete(object.key);
      cleaned++;
    }

    cursor = listed.truncated ? listed.cursor : undefined;
  } while (cursor);

  return cleaned;
}

export async function cleanupExpiredFiles(env: Env): Promise<number> {
  let deleted = 0;
  let cursor: string | undefined;
  const now = new Date();
  const folderIdsToClean: string[] = [];

  do {
    const listed = await env.BUCKET.list({
      prefix: "files/",
      cursor,
      limit: 500,
    });

    const toDelete: string[] = [];

    for (const object of listed.objects) {
      const expiresAt = object.customMetadata?.expiresAt;
      if (expiresAt && new Date(expiresAt) < now) {
        toDelete.push(object.key);

        // Track folder manifests so we can clean up all their files
        if (object.key.endsWith("/_manifest.json") && object.customMetadata?.type === "folder") {
          const match = object.key.match(/^files\/([^/]+)\/_manifest\.json$/);
          if (match) {
            folderIdsToClean.push(match[1]);
          }
        }
      }
    }

    if (toDelete.length > 0) {
      await env.BUCKET.delete(toDelete);
      deleted += toDelete.length;
    }

    cursor = listed.truncated ? listed.cursor : undefined;
  } while (cursor);

  // Clean up remaining folder files (those without expiresAt metadata on each file)
  for (const folderId of folderIdsToClean) {
    let folderCursor: string | undefined;
    do {
      const listed = await env.BUCKET.list({
        prefix: `files/${folderId}/`,
        cursor: folderCursor,
        limit: 500,
      });

      const keys = listed.objects.map((o) => o.key);
      if (keys.length > 0) {
        await env.BUCKET.delete(keys);
        deleted += keys.length;
      }

      folderCursor = listed.truncated ? listed.cursor : undefined;
    } while (folderCursor);
  }

  return deleted;
}

export async function cleanupExpiredAuth(env: Env): Promise<{ sessions: number; deviceCodes: number; rateLimits: number }> {
  const now = new Date().toISOString();
  const nowSec = Math.floor(Date.now() / 1000);

  const sessionsResult = await env.DB.prepare(
    "DELETE FROM sessions WHERE expires_at < ?",
  ).bind(now).run();

  const deviceCodesResult = await env.DB.prepare(
    "DELETE FROM device_codes WHERE expires_at < ?",
  ).bind(now).run();

  let rateLimitsDeleted = 0;
  try {
    const rateLimitsResult = await env.DB.prepare(
      "DELETE FROM rate_limits WHERE window_start < ?",
    ).bind(nowSec - 24 * 60 * 60).run();
    rateLimitsDeleted = rateLimitsResult.meta.changes ?? 0;
  } catch (err) {
    // Keep auth cleanup resilient during rollouts where migration may not yet be applied.
    console.error("Rate-limit cleanup failed:", err);
  }

  return {
    sessions: sessionsResult.meta.changes ?? 0,
    deviceCodes: deviceCodesResult.meta.changes ?? 0,
    rateLimits: rateLimitsDeleted,
  };
}

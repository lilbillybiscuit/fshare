import { Env } from "./types";

export async function cleanupAbandonedMultipartUploads(env: Env): Promise<number> {
  let cleaned = 0;
  let cursor: string | undefined;
  const now = new Date();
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
          try {
            const mpu = env.BUCKET.resumeMultipartUpload(state.key, state.uploadId);
            await mpu.abort();
          } catch {
            // Already completed or aborted
          }
        }
      } catch {
        // State file unreadable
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

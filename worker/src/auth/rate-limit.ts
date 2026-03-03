import { Env } from "../types";

const DEFAULT_RETRY_AFTER = 60;

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim().slice(0, 128);

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 128);
  }

  return "unknown";
}

export async function checkRateLimit(
  env: Env,
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<{ limited: boolean; retryAfter: number }> {
  const nowSec = Math.floor(Date.now() / 1000);
  const safeWindowSeconds = Math.max(windowSeconds, 1);
  const windowStart = nowSec - (nowSec % safeWindowSeconds);

  try {
    const row = await env.DB.prepare(
      `INSERT INTO rate_limits (rl_key, window_start, count)
       VALUES (?, ?, 1)
       ON CONFLICT(rl_key) DO UPDATE SET
         count = CASE
           WHEN rate_limits.window_start = excluded.window_start THEN rate_limits.count + 1
           ELSE 1
         END,
         window_start = CASE
           WHEN rate_limits.window_start = excluded.window_start THEN rate_limits.window_start
           ELSE excluded.window_start
         END
       RETURNING count`,
    )
      .bind(key, windowStart)
      .first<{ count: number }>();

    const count = row?.count ?? 1;
    return {
      limited: count > limit,
      retryAfter: Math.max(1, safeWindowSeconds - (nowSec % safeWindowSeconds)),
    };
  } catch (err) {
    // Fail open if rate-limit storage is unavailable so auth endpoints do not go down.
    console.error("Rate-limit check failed:", err);
    return { limited: false, retryAfter: DEFAULT_RETRY_AFTER };
  }
}

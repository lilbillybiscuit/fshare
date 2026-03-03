import { Env, Session } from "../types";
import { generateId } from "../id";

const SESSION_DURATION_DAYS = 30;
const COOKIE_MAX_AGE = SESSION_DURATION_DAYS * 24 * 60 * 60; // 30 days in seconds
const MAX_SESSIONS_PER_USER = 10;

export async function createSession(
  env: Env,
  userId: string,
  userAgent: string | null,
): Promise<string> {
  const token = generateId(32);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000);

  await env.DB.prepare(
    "INSERT INTO sessions (token, user_id, created_at, expires_at, user_agent) VALUES (?, ?, ?, ?, ?)",
  )
    .bind(token, userId, now.toISOString(), expiresAt.toISOString(), userAgent)
    .run();

  // Evict oldest sessions if the user exceeds the limit
  await env.DB.prepare(
    "DELETE FROM sessions WHERE user_id = ? AND token NOT IN (SELECT token FROM sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?)",
  )
    .bind(userId, userId, MAX_SESSIONS_PER_USER)
    .run();

  return token;
}

const SESSION_TOKEN_RE = /^[A-Za-z0-9]{16,64}$/;

export async function validateSession(
  env: Env,
  token: string,
): Promise<{ userId: string; email: string; isAdmin: boolean } | null> {
  if (!SESSION_TOKEN_RE.test(token)) {
    return null;
  }

  const row = await env.DB.prepare(
    "SELECT s.user_id, s.expires_at, u.email, u.is_admin FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.token = ?",
  )
    .bind(token)
    .first<{ user_id: string; expires_at: string; email: string; is_admin: number }>();

  if (!row) return null;

  if (new Date(row.expires_at) < new Date()) {
    await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    return null;
  }

  return {
    userId: row.user_id,
    email: row.email,
    isAdmin: row.is_admin === 1,
  };
}

export async function deleteSession(env: Env, token: string): Promise<void> {
  await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
}

export function setSessionCookie(token: string): string {
  return `fshare_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${COOKIE_MAX_AGE}`;
}

export function clearSessionCookie(): string {
  return "fshare_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0";
}

export function getTokenFromRequest(
  request: Request,
  options: { allowCookie?: boolean } = {},
): string | null {
  // Check Authorization header first (CLI)
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }

  if (!options.allowCookie) {
    return null;
  }

  // Fall back to cookie (browser)
  const cookie = request.headers.get("cookie");
  if (cookie) {
    const match = cookie.match(/fshare_session=([^\s;]+)/);
    if (match) return match[1];
  }

  return null;
}

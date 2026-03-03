import { Env, DeviceCode } from "../types";
import { generateId } from "../id";
import { createSession } from "./session";

const USER_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // No I, O, 0, 1
const DEVICE_CODE_EXPIRY_MINUTES = 15;

function generateUserCode(): string {
  // Rejection sampling to avoid modular bias (256 % 30 != 0)
  const maxUnbiased = 256 - (256 % USER_CODE_CHARS.length); // 240
  let code = "";
  while (code.length < 8) {
    const bytes = new Uint8Array(16); // generate extra to reduce loops
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length && code.length < 8; i++) {
      if (bytes[i] < maxUnbiased) {
        code += USER_CODE_CHARS[bytes[i] % USER_CODE_CHARS.length];
      }
    }
  }
  return code.slice(0, 4) + "-" + code.slice(4);
}

export async function createDeviceCode(env: Env): Promise<{
  device_code: string;
  user_code: string;
  expires_at: string;
}> {
  const deviceCode = generateId(32);
  const userCode = generateUserCode();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + DEVICE_CODE_EXPIRY_MINUTES * 60 * 1000);

  await env.DB.prepare(
    "INSERT INTO device_codes (device_code, user_code, created_at, expires_at, status) VALUES (?, ?, ?, ?, 'pending')",
  )
    .bind(deviceCode, userCode, now.toISOString(), expiresAt.toISOString())
    .run();

  return {
    device_code: deviceCode,
    user_code: userCode,
    expires_at: expiresAt.toISOString(),
  };
}

export async function pollDeviceCode(
  env: Env,
  deviceCode: string,
): Promise<{ status: string; token?: string }> {
  // Atomically claim authorized codes: delete and return in one step to prevent
  // a second poll from retrieving the same token.
  const authorized = await env.DB.prepare(
    "DELETE FROM device_codes WHERE device_code = ? AND status = 'authorized' AND session_token IS NOT NULL RETURNING session_token",
  )
    .bind(deviceCode)
    .first<{ session_token: string }>();

  if (authorized) {
    return { status: "authorized", token: authorized.session_token };
  }

  // Not authorized yet — check if it still exists and is valid
  const row = await env.DB.prepare(
    "SELECT status, expires_at FROM device_codes WHERE device_code = ?",
  )
    .bind(deviceCode)
    .first<{ status: string; expires_at: string }>();

  if (!row) {
    return { status: "not_found" };
  }

  if (new Date(row.expires_at) < new Date()) {
    await env.DB.prepare("DELETE FROM device_codes WHERE device_code = ?")
      .bind(deviceCode)
      .run();
    return { status: "expired" };
  }

  return { status: "pending" };
}

export async function authorizeDeviceCode(
  env: Env,
  userCode: string,
  userId: string,
  userAgent: string | null,
): Promise<{ success: boolean; error?: string }> {
  // Create session first, then atomically claim the device code.
  // If the atomic UPDATE matches 0 rows, we delete the orphan session.
  const sessionToken = await createSession(env, userId, userAgent || "CLI device code flow");

  const now = new Date().toISOString();

  // Atomic: only succeeds if code exists, is pending, and not expired
  const result = await env.DB.prepare(
    "UPDATE device_codes SET status = 'authorized', user_id = ?, session_token = ? WHERE user_code = ? AND status = 'pending' AND expires_at > ?",
  )
    .bind(userId, sessionToken, userCode, now)
    .run();

  if ((result.meta.changes ?? 0) === 0) {
    // Clean up the orphan session
    await env.DB.prepare("DELETE FROM sessions WHERE token = ?")
      .bind(sessionToken)
      .run();

    // Check why it failed to give a specific error
    const row = await env.DB.prepare(
      "SELECT status, expires_at FROM device_codes WHERE user_code = ?",
    )
      .bind(userCode)
      .first<{ status: string; expires_at: string }>();

    if (!row) {
      return { success: false, error: "Invalid code" };
    }
    if (new Date(row.expires_at) < new Date()) {
      await env.DB.prepare("DELETE FROM device_codes WHERE user_code = ?")
        .bind(userCode)
        .run();
      return { success: false, error: "Code expired" };
    }
    return { success: false, error: "Code already used" };
  }

  return { success: true };
}

import { Env, User, Invite } from "../types";
import { generateId } from "../id";
import { hashPassword, verifyPassword } from "../auth/password";
import { createSession, deleteSession, setSessionCookie, clearSessionCookie, getTokenFromRequest } from "../auth/session";
import { requireAuth, checkOrigin } from "../auth/middleware";
import { getClientIp, checkRateLimit } from "../auth/rate-limit";
import { createDeviceCode, pollDeviceCode, authorizeDeviceCode } from "../auth/device";
import { loginPageHtml, AUTH_PAGE_HEADERS, AUTH_PAGE_HEADERS_WITH_SCRIPT } from "../pages/login";
import { signupPageHtml } from "../pages/signup";
import { deviceVerifyPageHtml } from "../pages/device-verify";

function timingSafeEqual(a: string, b: string): boolean {
  // Compare over the longer string to avoid leaking length via timing
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length; // non-zero if lengths differ
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

const MAX_AUTH_BODY_BYTES = 4096;
const MAX_PASSWORD_LENGTH = 128;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function readRequestTextWithLimit(request: Request, maxBytes: number): Promise<string> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throw new Error("Request body too large");
    }
  }

  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;

    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("Request body too large");
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }

  return new TextDecoder().decode(merged);
}

async function parseFormOrJson(request: Request): Promise<Record<string, string>> {
  const text = await readRequestTextWithLimit(request, MAX_AUTH_BODY_BYTES);
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    if (!text.trim()) return {};
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error("Invalid JSON body");
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Invalid JSON body");
    }
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === "string") {
        result[key] = value;
      }
    }
    return result;
  }

  // URL-encoded form
  const params = new URLSearchParams(text);
  const result: Record<string, string> = {};
  for (const [key, value] of params) {
    result[key] = value;
  }
  return result;
}

function tooManyRequestsResponse(retryAfter: number): Response {
  return Response.json(
    { error: "Too many requests. Please try again shortly." },
    {
      status: 429,
      headers: { "retry-after": String(retryAfter) },
    },
  );
}

async function enforceRateLimit(
  request: Request,
  env: Env,
  scope: string,
  limit: number,
  windowSeconds: number,
): Promise<Response | null> {
  const ip = getClientIp(request);
  const { limited, retryAfter } = await checkRateLimit(
    env,
    `${scope}:${ip}`,
    limit,
    windowSeconds,
  );
  if (limited) {
    return tooManyRequestsResponse(retryAfter);
  }
  return null;
}

function validateEmail(email: string): string | null {
  const normalized = email.trim().toLowerCase();
  if (normalized.length > 254) return null;
  if (!EMAIL_REGEX.test(normalized)) return null;
  return normalized;
}

function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > MAX_PASSWORD_LENGTH) return "Password must be at most 128 characters";
  return null;
}

function htmlResponse(body: string, status: number, withScript = false): Response {
  return new Response(body, {
    status,
    headers: withScript ? AUTH_PAGE_HEADERS_WITH_SCRIPT : AUTH_PAGE_HEADERS,
  });
}

export async function handleAuthRoutes(
  request: Request,
  env: Env,
  url: URL,
): Promise<Response | null> {
  try {
    const path = url.pathname;
    const method = request.method;

    // GET /auth/login - login page
    if (method === "GET" && path === "/auth/login") {
      const next = url.searchParams.get("next") || undefined;
      return htmlResponse(loginPageHtml(undefined, next), 200);
    }

    // GET /auth/signup - signup page
    if (method === "GET" && path === "/auth/signup") {
      return htmlResponse(signupPageHtml(), 200);
    }

    // POST /auth/bootstrap - create first admin
    if (method === "POST" && path === "/auth/bootstrap") {
      return handleBootstrap(request, env);
    }

    // POST /auth/signup - create account with invite
    if (method === "POST" && path === "/auth/signup") {
      return handleSignup(request, env);
    }

    // POST /auth/login - email/password login
    if (method === "POST" && path === "/auth/login") {
      return handleLogin(request, env);
    }

    // POST /auth/logout - delete session
    if (method === "POST" && path === "/auth/logout") {
      return handleLogout(request, env);
    }

    // GET /auth/me - current user info
    if (method === "GET" && path === "/auth/me") {
      return handleMe(request, env);
    }

    // POST /auth/invite - create invite (admin only)
    if (method === "POST" && path === "/auth/invite") {
      return handleCreateInvite(request, env);
    }

    // POST /auth/device/code - CLI requests device code
    if (method === "POST" && path === "/auth/device/code") {
      return handleDeviceCode(request, env, url);
    }

    // POST /auth/device/poll - CLI polls for authorization
    if (method === "POST" && path === "/auth/device/poll") {
      return handleDevicePoll(request, env);
    }

    // GET /auth/device/verify - browser page to enter user code
    if (method === "GET" && path === "/auth/device/verify") {
      return handleDeviceVerifyPage(request, env);
    }

    // POST /auth/device/authorize - browser approves device code
    if (method === "POST" && path === "/auth/device/authorize") {
      return handleDeviceAuthorize(request, env);
    }

    return null; // not an auth route
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "Request body too large") {
        return Response.json({ error: "Request body too large" }, { status: 413 });
      }
      if (err.message === "Invalid JSON body") {
        return Response.json({ error: "Invalid JSON body" }, { status: 400 });
      }
    }
    throw err;
  }
}

async function handleBootstrap(request: Request, env: Env): Promise<Response> {
  const limited = await enforceRateLimit(request, env, "auth-bootstrap", 5, 300);
  if (limited) return limited;

  const configuredToken = (env.BOOTSTRAP_TOKEN || "").trim();
  if (!configuredToken) {
    return Response.json({ error: "Bootstrap is disabled: BOOTSTRAP_TOKEN is not configured" }, { status: 503 });
  }

  const providedToken = request.headers.get("x-bootstrap-token") || "";
  if (!timingSafeEqual(providedToken, configuredToken)) {
    return Response.json({ error: "Invalid bootstrap token" }, { status: 403 });
  }

  const body = await parseFormOrJson(request);
  const { email: rawEmail, password } = body;

  if (!rawEmail || !password) {
    return Response.json({ error: "Email and password required" }, { status: 400 });
  }

  const email = validateEmail(rawEmail);
  if (!email) {
    return Response.json({ error: "Invalid email address" }, { status: 400 });
  }

  const pwError = validatePassword(password);
  if (pwError) {
    return Response.json({ error: pwError }, { status: 400 });
  }

  const { hash, salt } = await hashPassword(password);
  const userId = generateId();
  const now = new Date().toISOString();

  // Atomic insert: only succeeds when users table is empty
  const insertResult = await env.DB.prepare(
    "INSERT INTO users (id, email, password_hash, password_salt, is_admin, created_at) SELECT ?, ?, ?, ?, 1, ? WHERE NOT EXISTS (SELECT 1 FROM users)",
  )
    .bind(userId, email, hash, salt, now)
    .run();

  if ((insertResult.meta.changes ?? 0) === 0) {
    return Response.json({ error: "Users already exist. Bootstrap is disabled." }, { status: 409 });
  }

  const token = await createSession(env, userId, request.headers.get("user-agent"));

  return Response.json(
    { id: userId, email, is_admin: true, token },
    {
      status: 201,
      headers: { "set-cookie": setSessionCookie(token) },
    },
  );
}

async function handleSignup(request: Request, env: Env): Promise<Response> {
  const limited = await enforceRateLimit(request, env, "auth-signup", 20, 300);
  if (limited) return limited;

  const body = await parseFormOrJson(request);
  const { invite, email: rawEmail, password } = body;
  const isForm = (request.headers.get("content-type") || "").includes("form");

  if (!invite || !rawEmail || !password) {
    const msg = "Invite code, email, and password are required";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }

  const email = validateEmail(rawEmail);
  if (!email) {
    const msg = "Invalid email address";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }

  const pwError = validatePassword(password);
  if (pwError) {
    if (isForm) {
      return htmlResponse(signupPageHtml(pwError), 400);
    }
    return Response.json({ error: pwError }, { status: 400 });
  }

  // Validate invite code
  const inviteRow = await env.DB.prepare("SELECT * FROM invites WHERE code = ?")
    .bind(invite)
    .first<Invite>();

  if (!inviteRow) {
    const msg = "Invalid invite code";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }

  if (inviteRow.used_by) {
    const msg = "Invite code already used";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }

  // Check if email already taken
  const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?")
    .bind(email)
    .first();
  if (existing) {
    const msg = "Email already in use";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }

  const { hash, salt } = await hashPassword(password);
  const userId = generateId();
  const now = new Date().toISOString();

  // Insert user first (before reserving invite to satisfy FK constraint on invites.used_by)
  try {
    await env.DB.prepare(
      "INSERT INTO users (id, email, password_hash, password_salt, is_admin, created_at, invited_by) VALUES (?, ?, ?, ?, 0, ?, ?)",
    )
      .bind(userId, email, hash, salt, now, inviteRow.created_by)
      .run();
  } catch {
    // Email uniqueness race — another request inserted the same email
    const msg = "Email already in use";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }

  // Atomically reserve invite so it cannot be used concurrently.
  const reserveResult = await env.DB.prepare(
    "UPDATE invites SET used_by = ?, used_at = ? WHERE code = ? AND used_by IS NULL",
  )
    .bind(userId, now, invite)
    .run();

  if ((reserveResult.meta.changes ?? 0) === 0) {
    // Invite was already claimed — rollback user creation
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(userId).run();
    const msg = "Invite code already used";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }

  const token = await createSession(env, userId, request.headers.get("user-agent"));

  if (isForm) {
    return new Response(null, {
      status: 302,
      headers: {
        location: "/",
        "set-cookie": setSessionCookie(token),
      },
    });
  }

  return Response.json(
    { id: userId, email, is_admin: false, token },
    {
      status: 201,
      headers: { "set-cookie": setSessionCookie(token) },
    },
  );
}

async function handleLogin(request: Request, env: Env): Promise<Response> {
  const limited = await enforceRateLimit(request, env, "auth-login", 20, 300);
  if (limited) return limited;

  const body = await parseFormOrJson(request);
  const { email: rawEmail, password, next } = body;
  const isForm = (request.headers.get("content-type") || "").includes("form");
  // Only allow safe relative paths for redirect
  const redirectTo = next && /^\/[a-zA-Z]/.test(next) && !next.includes("//") ? next : "/";

  if (!rawEmail || !password) {
    const msg = "Email and password required";
    if (isForm) {
      return htmlResponse(loginPageHtml(msg, next), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }

  const email = validateEmail(rawEmail);
  if (!email) {
    const msg = "Invalid email or password";
    if (isForm) {
      return htmlResponse(loginPageHtml(msg, next), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }

  const user = await env.DB.prepare("SELECT * FROM users WHERE email = ?")
    .bind(email)
    .first<User>();

  const invalidMsg = "Invalid email or password";
  if (!user) {
    if (isForm) {
      return htmlResponse(loginPageHtml(invalidMsg, next), 401);
    }
    return Response.json({ error: invalidMsg }, { status: 401 });
  }

  const valid = await verifyPassword(password, user.password_hash, user.password_salt);
  if (!valid) {
    if (isForm) {
      return htmlResponse(loginPageHtml(invalidMsg, next), 401);
    }
    return Response.json({ error: invalidMsg }, { status: 401 });
  }

  const token = await createSession(env, user.id, request.headers.get("user-agent"));

  if (isForm) {
    return new Response(null, {
      status: 302,
      headers: {
        location: redirectTo,
        "set-cookie": setSessionCookie(token),
      },
    });
  }

  return Response.json(
    {
      id: user.id,
      email: user.email,
      is_admin: user.is_admin === 1,
      token,
    },
    {
      headers: { "set-cookie": setSessionCookie(token) },
    },
  );
}

async function handleLogout(request: Request, env: Env): Promise<Response> {
  const token = getTokenFromRequest(request, { allowCookie: true });
  if (token) {
    await deleteSession(env, token);
  }

  return Response.json(
    { ok: true },
    {
      headers: { "set-cookie": clearSessionCookie() },
    },
  );
}

async function handleMe(request: Request, env: Env): Promise<Response> {
  const auth = await requireAuth(request, env);
  if (auth instanceof Response) return auth;

  return Response.json({
    id: auth.id,
    email: auth.email,
    is_admin: auth.is_admin,
  });
}

async function handleCreateInvite(request: Request, env: Env): Promise<Response> {
  const limited = await enforceRateLimit(request, env, "auth-invite", 30, 300);
  if (limited) return limited;

  const auth = await requireAuth(request, env);
  if (auth instanceof Response) return auth;

  if (!auth.is_admin) {
    return Response.json({ error: "Admin access required" }, { status: 403 });
  }

  const code = generateId();
  const now = new Date().toISOString();

  await env.DB.prepare(
    "INSERT INTO invites (code, created_by, created_at) VALUES (?, ?, ?)",
  )
    .bind(code, auth.id, now)
    .run();

  return Response.json({ code }, { status: 201 });
}

async function handleDeviceCode(request: Request, env: Env, url: URL): Promise<Response> {
  const limited = await enforceRateLimit(request, env, "auth-device-code", 30, 300);
  if (limited) return limited;

  const result = await createDeviceCode(env);

  return Response.json({
    device_code: result.device_code,
    user_code: result.user_code,
    verification_url: `${url.origin}/auth/device/verify`,
    expires_at: result.expires_at,
    interval: 5,
  });
}

async function handleDevicePoll(request: Request, env: Env): Promise<Response> {
  const limited = await enforceRateLimit(request, env, "auth-device-poll", 150, 300);
  if (limited) return limited;

  const body = await parseFormOrJson(request);
  const { device_code } = body;

  if (!device_code) {
    return Response.json({ error: "device_code required" }, { status: 400 });
  }
  if (!/^[A-Za-z0-9]{16,64}$/.test(device_code)) {
    return Response.json({ error: "Invalid device code" }, { status: 400 });
  }

  const result = await pollDeviceCode(env, device_code);

  if (result.status === "not_found") {
    return Response.json({ error: "Invalid device code" }, { status: 404 });
  }

  if (result.status === "expired") {
    return Response.json({ error: "Device code expired" }, { status: 410 });
  }

  if (result.status === "authorized" && result.token) {
    return Response.json({ status: "authorized", token: result.token });
  }

  return Response.json({ status: "pending" });
}

async function handleDeviceVerifyPage(request: Request, env: Env): Promise<Response> {
  const auth = await requireAuth(request, env, { allowCookie: true });
  if (auth instanceof Response) {
    // Redirect to login, preserving return URL
    return new Response(null, {
      status: 302,
      headers: { location: "/auth/login?next=/auth/device/verify" },
    });
  }

  return htmlResponse(deviceVerifyPageHtml(), 200, true);
}

async function handleDeviceAuthorize(request: Request, env: Env): Promise<Response> {
  const limited = await enforceRateLimit(request, env, "auth-device-authorize", 40, 300);
  if (limited) return limited;

  const auth = await requireAuth(request, env, { allowCookie: true });
  if (auth instanceof Response) return auth;

  if (!checkOrigin(request)) {
    return Response.json({ error: "Invalid origin" }, { status: 403 });
  }

  // Browser fetch/XHR requests are easier to abuse from hostile same-origin content.
  // Require navigational form submissions when browser sends fetch metadata.
  const fetchMode = request.headers.get("sec-fetch-mode");
  if (fetchMode && fetchMode !== "navigate") {
    return Response.json({ error: "Invalid request mode" }, { status: 403 });
  }

  const body = await parseFormOrJson(request);
  const { user_code } = body;

  if (!user_code) {
    return htmlResponse(deviceVerifyPageHtml("Please enter a device code"), 400, true);
  }

  // Normalize: uppercase, strip spaces
  const normalized = user_code.toUpperCase().replace(/\s/g, "");
  if (!/^[A-Z2-9-]{8,9}$/.test(normalized)) {
    return htmlResponse(deviceVerifyPageHtml("Invalid code format"), 400, true);
  }
  // Accept both XXXX-XXXX and XXXXXXXX formats
  const formatted = normalized.includes("-")
    ? normalized
    : normalized.slice(0, 4) + "-" + normalized.slice(4);

  const result = await authorizeDeviceCode(env, formatted, auth.id, request.headers.get("user-agent"));

  if (!result.success) {
    return htmlResponse(deviceVerifyPageHtml(result.error), 400, true);
  }

  return htmlResponse(deviceVerifyPageHtml(undefined, true), 200, true);
}

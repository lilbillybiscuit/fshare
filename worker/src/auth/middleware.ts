import { Env, AuthenticatedUser } from "../types";
import { getTokenFromRequest, validateSession } from "./session";

export async function requireAuth(
  request: Request,
  env: Env,
  options: { allowCookie?: boolean } = {},
): Promise<AuthenticatedUser | Response> {
  const token = getTokenFromRequest(request, {
    allowCookie: options.allowCookie ?? false,
  });
  if (!token) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  const session = await validateSession(env, token);
  if (!session) {
    return Response.json({ error: "Invalid or expired session" }, { status: 401 });
  }

  return {
    id: session.userId,
    email: session.email,
    is_admin: session.isAdmin,
  };
}

export function checkOrigin(request: Request): boolean {
  const url = new URL(request.url);
  const expectedHost = url.hostname;
  const origin = request.headers.get("origin");
  if (origin && origin !== "null") {
    try {
      // Compare hostnames only — scheme may differ behind Cloudflare (Flexible SSL)
      return new URL(origin).hostname === expectedHost;
    } catch {
      return false;
    }
  }
  // POST requests from browsers should have an Origin header.
  // Fall back to Referer check as a secondary signal.
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).hostname === expectedHost;
    } catch {
      return false;
    }
  }
  // No Origin or Referer — allow for non-browser clients (CLI, curl)
  return true;
}

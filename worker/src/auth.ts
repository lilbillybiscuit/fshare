export interface AuthenticatedUser {
  id: string
  email: string
  is_admin: boolean
}

const AUTH_SERVICE_URL = "https://auth.lilbillbiscuit.com"

export async function requireAuth(
  request: Request,
  _options: { allowCookie?: boolean } = {}
): Promise<AuthenticatedUser | Response> {
  const headers: Record<string, string> = {}

  const cookie = request.headers.get("cookie")
  if (cookie) {
    headers["cookie"] = cookie
  }

  const authHeader = request.headers.get("authorization")
  if (authHeader) {
    headers["authorization"] = authHeader
  }

  if (!cookie && !authHeader) {
    return Response.json({ error: "Authentication required" }, { status: 401 })
  }

  try {
    const res = await fetch(`${AUTH_SERVICE_URL}/api/auth/get-session`, {
      headers,
    })

    if (!res.ok) {
      return Response.json({ error: "Invalid or expired session" }, { status: 401 })
    }

    const data = (await res.json()) as {
      user?: { id: string; email: string; name?: string; image?: string }
      session?: { token: string }
    }

    if (!data?.user) {
      return Response.json({ error: "Invalid or expired session" }, { status: 401 })
    }

    return {
      id: data.user.id,
      email: data.user.email,
      is_admin: false,
    }
  } catch {
    return Response.json({ error: "Auth service unavailable" }, { status: 503 })
  }
}

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { RENDER_CLOUD_URL } from "@/lib/api-client";

/**
 * ==============================================================================
 * WEARSY BFF - Current User Session Route Handler
 * Trả về thông tin phiên người dùng hiện tại từ cookie HttpOnly
 * ==============================================================================
 */

export const dynamic = "force-dynamic";

function decodeJwtPayload(token: string): Record<string, any> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = Buffer.from(base64, "base64").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function getFallbackSessionUser(
  token: string,
  sessionCookie?: string
): Record<string, any> | null {
  const payload = decodeJwtPayload(token);
  if (payload?.exp && Date.now() >= payload.exp * 1000) {
    return null;
  }

  if (sessionCookie) {
    try {
      const parsed = JSON.parse(sessionCookie);
      if (parsed && parsed.email) {
        return {
          ...parsed,
          role: payload?.role || parsed.role || "USER",
        };
      }
    } catch {
      // Ignore malformed session cookie
    }
  }

  if (payload?.sub && payload?.email) {
    return {
      id: payload.sub,
      email: payload.email,
      full_name: payload.email.split("@")[0],
      role: payload.role || "USER",
      is_vip: false,
    };
  }

  return null;
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const cookieStore = cookies();
  const token =
    req.cookies.get("wearsy_access_token")?.value ||
    cookieStore.get("wearsy_access_token")?.value;

  if (!token) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 200 }
    );
  }

  const sessionCookie =
    req.cookies.get("wearsy_user_session")?.value ||
    cookieStore.get("wearsy_user_session")?.value;

  const backendBaseUrl = (
    process.env.BACKEND_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    RENDER_CLOUD_URL
  ).replace(/\/+$/, "");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(`${backendBaseUrl}/auth/me`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (response.ok) {
      const data = await response.json();
      return NextResponse.json(
        { authenticated: true, user: data.user },
        { status: 200 }
      );
    }

    // Only reject definitively if token is unauthorized/forbidden
    if (response.status === 401 || response.status === 403) {
      return NextResponse.json(
        { authenticated: false, user: null },
        { status: 200 }
      );
    }

    // Fallback when backend hasn't deployed /auth/me yet (404)
    const fallbackUser = getFallbackSessionUser(token, sessionCookie);
    return NextResponse.json(
      { authenticated: Boolean(fallbackUser), user: fallbackUser },
      { status: 200 }
    );
  } catch {
    const fallbackUser = getFallbackSessionUser(token, sessionCookie);
    return NextResponse.json(
      { authenticated: Boolean(fallbackUser), user: fallbackUser },
      { status: 200 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

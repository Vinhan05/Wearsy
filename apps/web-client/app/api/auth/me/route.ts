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

export async function GET(req: NextRequest): Promise<NextResponse> {
  const cookieStore = cookies();
  const token =
    req.cookies.get("wearsy_access_token")?.value ||
    cookieStore.get("wearsy_access_token")?.value;
  if (!token) {
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
      },
      { status: 200 }
    );
  }

  const backendBaseUrl =
    process.env.BACKEND_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    RENDER_CLOUD_URL;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${backendBaseUrl}/auth/me`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
    }

    const data = await response.json();
    return NextResponse.json(
      {
        authenticated: true,
        user: data.user,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
      },
      { status: 200 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

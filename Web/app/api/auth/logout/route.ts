import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

/**
 * ==============================================================================
 * API Route Handler: /api/auth/logout
 * Xóa an toàn HttpOnly Cookie phiên làm việc
 * ==============================================================================
 */

export async function POST(req: NextRequest): Promise<NextResponse> {
  const isHttps =
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";
  const isSecure = process.env.NODE_ENV === "production" && isHttps;

  const cookieStore = cookies();
  cookieStore.set({
    name: "wearsy_auth_token",
    value: "",
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });

  return NextResponse.json({
    success: true,
    message: "Đăng xuất an toàn thành công.",
  });
}

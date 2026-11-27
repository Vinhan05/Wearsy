import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { RENDER_CLOUD_URL } from "@/lib/api-client";

/**
 * ==============================================================================
 * WEARSY BFF - Logout Route Handler
 * 1. Gọi backend để thu hồi JWT (Token Blacklist)
 * 2. Xóa sạch HttpOnly Cookie wearsy_access_token & wearsy_user_session
 * ==============================================================================
 */

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest): Promise<NextResponse> {
  const cookieStore = cookies();
  const token =
    req.cookies.get("wearsy_access_token")?.value ||
    cookieStore.get("wearsy_access_token")?.value;

  if (token) {
    const backendBaseUrl =
      process.env.BACKEND_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      RENDER_CLOUD_URL;

    try {
      await fetch(`${backendBaseUrl}/auth/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      }).catch(() => null);
    } catch {
      // Bỏ qua lỗi backend khi logout, vẫn dọn sạch cookie ở client
    }
  }

  const isHttps =
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";
  const isSecure = process.env.NODE_ENV === "production" && isHttps;

  // Xóa sạch cookie an toàn
  cookieStore.set({
    name: "wearsy_access_token",
    value: "",
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });

  cookieStore.set({
    name: "wearsy_user_session",
    value: "",
    httpOnly: false,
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

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { AuthApiResponse, AuthUser } from "@/lib/auth/auth-schema";
import { RENDER_CLOUD_URL } from "@/lib/api-client";

export const dynamic = "force-dynamic";

const GoogleAuthRequestSchema = z.object({
  accessToken: z
    .string()
    .trim()
    .min(10, "Mã xác thực Google không hợp lệ."),
});

interface GoogleUserInfo {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  given_name?: string;
  picture?: string;
}

function formatBackendError(message: unknown, fallback: string): string {
  if (Array.isArray(message) && message.length > 0) {
    return String(message[0]);
  }
  if (typeof message === "string" && message.trim().length > 0) {
    return message;
  }
  return fallback;
}

export async function POST(
  req: NextRequest
): Promise<NextResponse<AuthApiResponse>> {
  try {
    const rawBody = await req.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json(
        {
          success: false,
          error: "Dữ liệu gửi lên không đúng định dạng JSON.",
        },
        { status: 400 }
      );
    }

    const parseResult = GoogleAuthRequestSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parseResult.error.issues[0]?.message ||
            "Thiếu mã xác thực Google.",
        },
        { status: 400 }
      );
    }

    const { accessToken } = parseResult.data;

    // 1. Server-side verification against Google UserInfo API
    const googleController = new AbortController();
    const googleTimeout = setTimeout(() => googleController.abort(), 10000);

    let googleInfo: GoogleUserInfo;
    try {
      const googleRes = await fetch(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/json",
          },
          signal: googleController.signal,
          cache: "no-store",
        }
      );

      if (!googleRes.ok) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Xác thực tài khoản Google không thành công hoặc đã hết hạn.",
          },
          { status: 401 }
        );
      }

      googleInfo = (await googleRes.json()) as GoogleUserInfo;
    } catch {
      return NextResponse.json(
        {
          success: false,
          error:
            "Không thể xác minh tài khoản với máy chủ Google. Vui lòng thử lại.",
        },
        { status: 502 }
      );
    } finally {
      clearTimeout(googleTimeout);
    }

    if (!googleInfo.email || googleInfo.email_verified === false) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Xác thực tài khoản Google không thành công hoặc email chưa được xác minh.",
        },
        { status: 401 }
      );
    }

    const cleanEmail = googleInfo.email.trim().toLowerCase();
    const fullName =
      googleInfo.name?.trim() ||
      googleInfo.given_name?.trim() ||
      cleanEmail.split("@")[0];
    const avatarUrl = googleInfo.picture || null;
    const googleId = googleInfo.sub || undefined;

    // 2. Sync verified Google account with WEARSY Backend (/auth/google)
    const primaryUrl = (
      process.env.BACKEND_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      RENDER_CLOUD_URL
    ).replace(/\/+$/, "");
    const fallbackUrl = RENDER_CLOUD_URL.replace(/\/+$/, "");

    const candidateUrls =
      primaryUrl === fallbackUrl ? [primaryUrl] : [primaryUrl, fallbackUrl];

    let backendRes: Response | null = null;

    for (const baseUrl of candidateUrls) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);
      try {
        backendRes = await fetch(`${baseUrl}/auth/google`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "X-Forwarded-For":
              req.headers.get("x-forwarded-for") || req.ip || "",
          },
          body: JSON.stringify({
            email: cleanEmail,
            full_name: fullName,
            avatar_url: avatarUrl,
            google_id: googleId,
          }),
          signal: controller.signal,
          cache: "no-store",
        });
        break;
      } catch {
        backendRes = null;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    if (!backendRes) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Không thể kết nối tới máy chủ WEARSY để đồng bộ tài khoản Google. Vui lòng thử lại sau.",
        },
        { status: 503 }
      );
    }

    if (!backendRes.ok) {
      const errJson = await backendRes.json().catch(() => ({}));
      return NextResponse.json(
        {
          success: false,
          error: formatBackendError(
            errJson?.message,
            "Đăng nhập Google không thành công. Vui lòng thử lại sau."
          ),
        },
        { status: backendRes.status }
      );
    }

    const data = await backendRes.json();
    const token: string | undefined = data?.token;
    const user: AuthUser | undefined = data?.user;

    if (!token || !user) {
      return NextResponse.json(
        {
          success: false,
          error: "Dữ liệu xác thực từ máy chủ không hợp lệ.",
        },
        { status: 500 }
      );
    }

    // 3. Store JWT safely in HttpOnly Cookie
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";
    const isSecure = process.env.NODE_ENV === "production" && isHttps;
    const maxAge = 7 * 24 * 60 * 60;

    const cookieStore = cookies();

    cookieStore.set({
      name: "wearsy_access_token",
      value: token,
      httpOnly: true,
      secure: isSecure,
      sameSite: "lax",
      path: "/",
      maxAge,
    });

    cookieStore.set({
      name: "wearsy_user_session",
      value: JSON.stringify({
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        is_vip: user.is_vip,
        avatar_url: user.avatar_url,
      }),
      httpOnly: false,
      secure: isSecure,
      sameSite: "lax",
      path: "/",
      maxAge,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Đăng nhập Google thành công! Chào mừng bạn đến với WEARSY.",
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name || fullName,
          role: user.role || "USER",
          is_vip: user.is_vip || false,
          vip_expires_at: user.vip_expires_at || null,
          avatar_url: user.avatar_url || avatarUrl,
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Đã xảy ra lỗi nội bộ trong quá trình đăng nhập Google.",
      },
      { status: 500 }
    );
  }
}

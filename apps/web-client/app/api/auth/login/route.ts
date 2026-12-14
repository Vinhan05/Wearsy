import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { LoginSchema, LoginApiResponse, AuthUser } from "@/lib/auth/auth-schema";
import { RENDER_CLOUD_URL } from "@/lib/api-client";

/**
 * ==============================================================================
 * WEARSY BFF - Secure Login Route Handler (Next.js 14 App Router)
 * Kết nối trực tiếp với WEARSY API Server & Supabase PostgreSQL Database.
 * 1. Client & Server Schema Validation (Zod)
 * 2. Ngăn ngừa User Enumeration với thông báo lỗi bảo mật chung
 * 3. Lưu trữ JWT thật an toàn bằng HttpOnly, SameSite=Lax Cookie
 * ==============================================================================
 */

export const dynamic = "force-dynamic";

function formatBackendError(message: unknown, fallback: string): string {
  if (Array.isArray(message) && message.length > 0) {
    return String(message[0]);
  }
  if (typeof message === "string" && message.trim().length > 0) {
    return message;
  }
  return fallback;
}

export async function POST(req: NextRequest): Promise<NextResponse<LoginApiResponse>> {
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

    // 1. Server-side validation via Zod
    const parseResult = LoginSchema.safeParse(rawBody);
    if (!parseResult.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parseResult.error.issues) {
        const field = issue.path[0] as string;
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }

      return NextResponse.json(
        {
          success: false,
          error: "Vui lòng kiểm tra lại thông tin đăng nhập.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const { email, password, rememberMe, otp } = parseResult.data;
    const cleanEmail = email.toLowerCase().trim();

    // 2. Xác thực trực tiếp với Backend API Server (Supabase PostgreSQL)
    const backendBaseUrl =
      process.env.BACKEND_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      RENDER_CLOUD_URL;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    let backendRes: Response;
    try {
      backendRes = await fetch(`${backendBaseUrl}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-Forwarded-For": req.headers.get("x-forwarded-for") || req.ip || "",
        },
        body: JSON.stringify({ email: cleanEmail, password, otp }),
        signal: controller.signal,
        cache: "no-store",
      });
    } catch {
      return NextResponse.json(
        {
          success: false,
          error:
            "Không thể kết nối tới máy chủ cơ sở dữ liệu. Vui lòng kiểm tra backend và thử lại.",
        },
        { status: 503 }
      );
    } finally {
      clearTimeout(timeoutId);
    }

    if (!backendRes.ok) {
      if (backendRes.status === 401) {
        // OWASP: Thông báo lỗi chung, không tiết lộ email có tồn tại hay không
        return NextResponse.json(
          {
            success: false,
            error: "Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.",
          },
          { status: 401 }
        );
      }

      if (backendRes.status === 429) {
        return NextResponse.json(
          {
            success: false,
            error: "Bạn đã đăng nhập sai quá nhiều lần. Vui lòng đợi trong 1 phút.",
          },
          { status: 429 }
        );
      }

      const errJson = await backendRes.json().catch(() => ({}));
      return NextResponse.json(
        {
          success: false,
          error: formatBackendError(
            errJson?.message,
            "Đăng nhập không thành công. Vui lòng thử lại sau."
          ),
        },
        { status: backendRes.status }
      );
    }

    const data = await backendRes.json();
    if (data?.requires_2fa) {
      return NextResponse.json({ success: false, requires_2fa: true, challenge_email: data.challenge_email, error: data.message || "Vui lòng nhập mã OTP đã gửi tới email quản trị." }, { status: 200 });
    }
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

    // 3. Lưu JWT thật an toàn với HttpOnly Cookie
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";
    const isSecure = process.env.NODE_ENV === "production" && isHttps;
    const maxAge = rememberMe ? 7 * 24 * 60 * 60 : 24 * 60 * 60;

    const cookieStore = cookies();

    cookieStore.set({
      name: "wearsy_access_token",
      value: token,
      httpOnly: true,
      secure: isSecure,
      sameSite: "lax",
      path: "/",
      maxAge: maxAge,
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
      maxAge: maxAge,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Đăng nhập thành công! Chào mừng bạn quay lại WEARSY.",
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
          is_vip: user.is_vip,
          vip_expires_at: user.vip_expires_at,
          avatar_url: user.avatar_url,
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Đã xảy ra lỗi nội bộ trong quá trình đăng nhập.",
      },
      { status: 500 }
    );
  }
}

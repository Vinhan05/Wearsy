import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { RegisterSchema, RegisterApiResponse } from "@/lib/auth/auth-schema";
import { RENDER_CLOUD_URL } from "@/lib/api-client";

export const dynamic = "force-dynamic";

/**
 * ==============================================================================
 * WEARSY BFF - Register Route Handler (Next.js 14 App Router)
 * Kết nối trực tiếp với WEARSY API Server & Supabase PostgreSQL Database.
 * 1. Client & Server Schema Validation (Zod)
 * 2. Hash mật khẩu an toàn trên backend (bcrypt 12 rounds) và lưu vào PostgreSQL
 * 3. Lưu trữ JWT thật bằng HttpOnly, SameSite=Lax Cookie
 * ==============================================================================
 */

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
): Promise<NextResponse<RegisterApiResponse>> {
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
    const parseResult = RegisterSchema.safeParse(rawBody);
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
          error: "Vui lòng kiểm tra lại thông tin đăng ký.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, password } = parseResult.data;
    const cleanEmail = email.toLowerCase().trim();

    // 2. Chuyển tiếp trực tiếp tới backend NestJS -> lưu vào Supabase PostgreSQL
    const backendBaseUrl =
      process.env.BACKEND_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      RENDER_CLOUD_URL;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    let backendRes: Response;
    try {
      backendRes = await fetch(`${backendBaseUrl}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-Forwarded-For": req.headers.get("x-forwarded-for") || req.ip || "",
        },
        body: JSON.stringify({
          email: cleanEmail,
          password,
          full_name: name,
        }),
        signal: controller.signal,
        cache: "no-store",
      });
    } catch {
      return NextResponse.json(
        {
          success: false,
          error:
            "Không thể kết nối tới máy chủ để lưu tài khoản. Vui lòng thử lại sau.",
        },
        { status: 503 }
      );
    } finally {
      clearTimeout(timeoutId);
    }

    if (!backendRes.ok) {
      const errJson = await backendRes.json().catch(() => ({}));
      return NextResponse.json(
        {
          success: false,
          error: formatBackendError(
            errJson?.message,
            "Đăng ký không thành công. Email có thể đã được sử dụng."
          ),
        },
        { status: backendRes.status }
      );
    }

    const data = await backendRes.json();
    const token: string | undefined = data?.token;
    const user: any = data?.user;

    if (!token || !user) {
      return NextResponse.json(
        {
          success: false,
          error: "Dữ liệu xác thực từ máy chủ không hợp lệ.",
        },
        { status: 500 }
      );
    }

    // 3. Lưu JWT thật HttpOnly Cookie
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";
    const isSecure = process.env.NODE_ENV === "production" && isHttps;

    const cookieStore = cookies();
    cookieStore.set({
      name: "wearsy_access_token",
      value: token,
      httpOnly: true,
      secure: isSecure,
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    cookieStore.set({
      name: "wearsy_user_session",
      value: JSON.stringify({
        id: user.id,
        email: user.email,
        full_name: user.full_name || name,
        role: user.role || "USER",
        is_vip: user.is_vip || false,
        avatar_url: user.avatar_url || null,
      }),
      httpOnly: false,
      secure: isSecure,
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Đăng ký tài khoản WEARSY thành công!",
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name || name,
          role: user.role || "USER",
          is_vip: user.is_vip || false,
          vip_expires_at: user.vip_expires_at || null,
          avatar_url: user.avatar_url,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Đã xảy ra lỗi nội bộ trong quá trình đăng ký.",
      },
      { status: 500 }
    );
  }
}

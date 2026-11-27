import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { LoginSchema, AuthApiResponse } from "@/lib/auth/auth-schema";
import {
  verifyPassword,
  generateToken,
  checkBruteForceLockout,
  recordFailedAttempt,
  resetFailedAttempts,
} from "@/lib/auth/security";
import { findUserByEmail, toSafeUser } from "@/lib/auth/user-store";

export const dynamic = "force-dynamic";

/**
 * ==============================================================================
 * API Route Handler: /api/auth/login (Next.js 14 App Router)
 * Tuân thủ fullstack-guardian & secure-code-guardian:
 * - Chống Brute-Force Rate Limiting (5 lần sai -> Khóa 15 phút)
 * - Server-side validation via Zod
 * - Bcrypt compare password
 * - Không rò rỉ thông tin người dùng trong mã lỗi (chống User Enumeration)
 * - HttpOnly Cookie storage cho JWT (chống XSS)
 * ==============================================================================
 */

export async function POST(
  req: NextRequest
): Promise<NextResponse<AuthApiResponse>> {
  try {
    const rawBody = await req.json().catch(() => null);

    if (!rawBody) {
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu gửi lên không đúng định dạng JSON.",
          error: "Dữ liệu gửi lên không đúng định dạng JSON.",
        },
        { status: 400 }
      );
    }

    // 1. Server-side validation via Zod
    const result = LoginSchema.safeParse(rawBody);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string;
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }

      return NextResponse.json(
        {
          success: false,
          message: "Thông tin đăng nhập không hợp lệ.",
          error: "Vui lòng kiểm tra lại thông tin.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const { email, password, rememberMe } = result.data;
    const cleanEmail = email.toLowerCase().trim();

    // 2. Chống tấn công Brute-force: Kiểm tra IP & Email
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "client-local";
    const rateLimitKey = `${clientIp}:${cleanEmail}`;

    const lockoutStatus = checkBruteForceLockout(rateLimitKey);
    if (lockoutStatus.isLocked) {
      return NextResponse.json(
        {
          success: false,
          message: "Tài khoản tạm thời bị khóa do nhập sai quá nhiều lần.",
          error: `Bạn đã thử đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ${lockoutStatus.remainingMinutes} phút để đảm bảo an toàn.`,
        },
        { status: 429 }
      );
    }

    // 3. Tìm tài khoản trong cơ sở dữ liệu
    const user = await findUserByEmail(cleanEmail);

    // 4. Xác thực mật khẩu với Bcrypt
    // OWASP & Secure Code Guardian: Luôn trả thông báo chung, không tiết lộ email có tồn tại hay không
    let isPasswordValid = false;
    if (user) {
      isPasswordValid = await verifyPassword(password, user.passwordHash);
    }

    if (!user || !isPasswordValid) {
      // Ghi nhận lần thử sai để kích hoạt lockout khi cần
      recordFailedAttempt(rateLimitKey);

      return NextResponse.json(
        {
          success: false,
          message: "Đăng nhập không thành công.",
          error: "Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.",
        },
        { status: 401 }
      );
    }

    // 5. Đăng nhập thành công -> Xóa bộ đếm thử sai
    resetFailedAttempts(rateLimitKey);

    const safeUser = toSafeUser(user);
    const tokenDuration = rememberMe ? "7d" : "24h";
    const token = generateToken(safeUser, tokenDuration);

    // 6. Lưu JWT an toàn vào HttpOnly Cookie (Chống XSS)
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";
    const isSecure = process.env.NODE_ENV === "production" && isHttps;
    const maxAge = rememberMe ? 7 * 24 * 60 * 60 : 24 * 60 * 60;

    const cookieStore = cookies();
    cookieStore.set({
      name: "wearsy_auth_token",
      value: token,
      httpOnly: true,
      secure: isSecure,
      sameSite: "lax",
      path: "/",
      maxAge: maxAge,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Đăng nhập thành công!",
        user: safeUser,
      },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        message: "Lỗi nội bộ khi đăng nhập.",
        error: "Đã xảy ra lỗi nội bộ trong quá trình đăng nhập.",
      },
      { status: 500 }
    );
  }
}

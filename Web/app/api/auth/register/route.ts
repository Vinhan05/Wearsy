import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { RegisterSchema, AuthApiResponse } from "@/lib/auth/auth-schema";
import { hashPassword, generateToken } from "@/lib/auth/security";
import { findUserByEmail, createUser } from "@/lib/auth/user-store";

export const dynamic = "force-dynamic";

/**
 * ==============================================================================
 * API Route Handler: /api/auth/register (Next.js 14 App Router)
 * Tuân thủ fullstack-guardian & secure-code-guardian:
 * - Server-side validation via Zod
 * - Bcrypt password hashing (12 rounds)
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

    // 1. Kiểm tra tính hợp lệ dữ liệu bằng Zod (Server-side validation)
    const result = RegisterSchema.safeParse(rawBody);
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
          message: "Thông tin đăng ký không hợp lệ.",
          error: "Vui lòng kiểm tra lại các trường thông tin.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, password } = result.data;
    const cleanEmail = email.toLowerCase().trim();

    // 2. Kiểm tra email đã tồn tại hay chưa
    const existing = await findUserByEmail(cleanEmail);
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message: "Email này đã được sử dụng.",
          error: "Email này đã được đăng ký tài khoản. Vui lòng chọn email khác hoặc đăng nhập.",
          fieldErrors: {
            email: "Địa chỉ email này đã được sử dụng.",
          },
        },
        { status: 409 }
      );
    }

    // 3. Hash mật khẩu an toàn với bcrypt (12 rounds)
    const passwordHash = await hashPassword(password);

    // 4. Lưu người dùng vào cơ sở dữ liệu
    const safeUser = await createUser({
      name,
      email: cleanEmail,
      passwordHash,
    });

    // 5. Tạo JWT Token
    const token = generateToken(safeUser, "24h");

    // 6. Lưu JWT an toàn vào HttpOnly Cookie (Chống tấn công XSS)
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";
    const isSecure = process.env.NODE_ENV === "production" && isHttps;

    const cookieStore = cookies();
    cookieStore.set({
      name: "wearsy_auth_token",
      value: token,
      httpOnly: true,
      secure: isSecure,
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60, // 24 giờ
    });

    return NextResponse.json(
      {
        success: true,
        message: "Đăng ký tài khoản thành công!",
        user: safeUser,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        message: "Lỗi nội bộ máy chủ khi đăng ký.",
        error: "Đã xảy ra lỗi không xác định. Vui lòng thử lại sau.",
      },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth/security";
import { findUserByEmail, toSafeUser } from "@/lib/auth/user-store";

export const dynamic = "force-dynamic";

/**
 * ==============================================================================
 * API Route Handler: /api/auth/me
 * Xác thực token từ HttpOnly Cookie và trả về profile người dùng hiện tại
 * ==============================================================================
 */

export async function GET(req: NextRequest): Promise<NextResponse> {
  const cookieStore = cookies();
  const token =
    req.cookies.get("wearsy_auth_token")?.value ||
    cookieStore.get("wearsy_auth_token")?.value;

  if (!token) {
    return NextResponse.json({
      authenticated: false,
      user: null,
    });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({
      authenticated: false,
      user: null,
    });
  }

  const user = await findUserByEmail(payload.email);
  if (!user) {
    return NextResponse.json({
      authenticated: false,
      user: null,
    });
  }

  return NextResponse.json({
    authenticated: true,
    user: toSafeUser(user),
  });
}

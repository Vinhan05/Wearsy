import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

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
  const userSessionStr =
    req.cookies.get("wearsy_user_session")?.value ||
    cookieStore.get("wearsy_user_session")?.value;

  if (!token || !userSessionStr) {
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
      },
      { status: 200 }
    );
  }

  try {
    const user = JSON.parse(userSessionStr);
    return NextResponse.json(
      {
        authenticated: true,
        user,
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
  }
}

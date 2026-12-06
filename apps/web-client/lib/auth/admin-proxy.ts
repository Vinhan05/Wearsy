import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const backendUrl =
  process.env.BACKEND_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  process.env.RENDER_CLOUD_URL ||
  "http://localhost:8000";

export async function proxyAdminRequest(
  request: NextRequest,
  path: string,
  init: RequestInit = {},
) {
  const token = cookies().get("wearsy_access_token")?.value;
  if (!token) return NextResponse.json({ message: "Chưa đăng nhập" }, { status: 401 });

  try {
    const response = await fetch(`${backendUrl}${path}`, {
      ...init,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(init.headers || {}),
      },
    });
    const body = await response.text();
    return new NextResponse(body, {
      status: response.status,
      headers: { "Content-Type": response.headers.get("content-type") || "application/json" },
    });
  } catch {
    return NextResponse.json({ message: "Không thể kết nối máy chủ" }, { status: 502 });
  }
}

import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/auth/admin-proxy";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.search;
  return proxyAdminRequest(request, `/admin/users${query}`);
}

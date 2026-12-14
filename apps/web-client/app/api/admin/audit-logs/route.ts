import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/auth/admin-proxy";

export async function GET(request: NextRequest) {
  const limit = request.nextUrl.searchParams.get("limit") || "50";
  return proxyAdminRequest(request, `/admin/audit-logs?limit=${encodeURIComponent(limit)}`);
}

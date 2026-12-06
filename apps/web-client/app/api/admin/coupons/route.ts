import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/auth/admin-proxy";

export async function GET(request: NextRequest) {
  return proxyAdminRequest(request, "/admin/coupons");
}

export async function POST(request: NextRequest) {
  return proxyAdminRequest(request, "/admin/coupons", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  });
}

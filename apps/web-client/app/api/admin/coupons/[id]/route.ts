import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/auth/admin-proxy";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  return proxyAdminRequest(request, `/admin/coupons/${params.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  });
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  return proxyAdminRequest(request, `/admin/coupons/${params.id}`, { method: "DELETE" });
}

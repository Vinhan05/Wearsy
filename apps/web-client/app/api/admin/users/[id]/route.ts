import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/auth/admin-proxy";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  return proxyAdminRequest(request, `/admin/users/${params.id}`);
}

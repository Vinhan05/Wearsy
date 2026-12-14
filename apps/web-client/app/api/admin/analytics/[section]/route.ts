import { NextRequest, NextResponse } from 'next/server';
import { proxyAdminRequest } from '@/lib/auth/admin-proxy';

const allowedSections = new Set(['wardrobe', 'ai']);

export async function GET(request: NextRequest, { params }: { params: { section: string } }) {
  if (!allowedSections.has(params.section)) {
    return NextResponse.json({ message: 'Phân tích không hợp lệ' }, { status: 404 });
  }
  return proxyAdminRequest(request, `/admin/analytics/${params.section}`);
}

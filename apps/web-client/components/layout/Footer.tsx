import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, Shirt, ShieldCheck, UserPlus, LogIn } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white text-[#6B7280] py-14">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-neutral-200 bg-white shadow-xs shrink-0 flex items-center justify-center p-1">
                <Image
                  src="/assets/images/logo_icon.png"
                  alt="WEARSY"
                  width={24}
                  height={24}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-heading text-lg font-extrabold tracking-tight text-[#111827]">
                WEARSY<span className="text-[#8A6728]">.</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
              Trợ lý thời trang & tủ đồ thông minh đồng bộ đa nền tảng Web và Mobile App,
              giúp bạn mặc đẹp tinh tế mỗi ngày từ chính tủ đồ sẵn có.
            </p>
            <div className="flex items-center gap-1.5 text-xs text-[#8A6728] font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Bảo mật dữ liệu cá nhân chuẩn mực</span>
            </div>
          </div>

          {/* Trải nghiệm chính */}
          <div>
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#111827] mb-4">
              Khám Phá
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/wardrobe" className="hover:text-[#111827] transition-colors flex items-center gap-2">
                  <Shirt className="w-3.5 h-3.5 text-[#8A6728]" /> Tủ Đồ Số & Thanh Treo 3D
                </Link>
              </li>
              <li>
                <Link href="/stylist" className="hover:text-[#111827] transition-colors flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#8A6728]" /> AI Stylist Trực Tuyến
                </Link>
              </li>
              <li>
                <Link href="/#ai-lab" className="hover:text-[#111827] transition-colors flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#8A6728]" /> Thử Phối Đồ Nhanh
                </Link>
              </li>
            </ul>
          </div>

          {/* Tài khoản */}
          <div>
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#111827] mb-4">
              Tài Khoản Đồng Bộ
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="hover:text-[#111827] transition-colors flex items-center gap-2">
                  <LogIn className="w-3.5 h-3.5 text-[#8A6728]" /> Đăng nhập
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#111827] transition-colors flex items-center gap-2">
                  <UserPlus className="w-3.5 h-3.5 text-[#8A6728]" /> Tạo tài khoản mới
                </Link>
              </li>
            </ul>
          </div>

          {/* Giá trị phong cách */}
          <div>
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#111827] mb-4">
              Triết Lý Thời Trang
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-[#6B7280]">
              <li>Phối màu cân đối theo tỷ lệ 60-30-10</li>
              <li>Tôn vóc dáng & sắc thái da người Việt</li>
              <li>Tối ưu Cost-Per-Wear, mua sắm bền vững</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7280]">
          <div>© 2026 WEARSY • EXE101 Trường Đại học FPT</div>
          <div className="flex items-center gap-1">
            Phong cách đồng bộ <span className="text-[#8A6728] font-semibold">Wearsy Minimalist Studio</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

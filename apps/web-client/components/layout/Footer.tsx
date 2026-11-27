import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Smartphone, Sparkles, Shirt, ShieldCheck, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-obsidian-dark text-white/70 py-16">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  minWidth: "32px",
                  minHeight: "32px",
                  position: "relative",
                }}
                className="w-8 h-8 rounded-full overflow-hidden border border-gold/40 shrink-0 bg-black/40"
              >
                <Image
                  src="/assets/images/logo_icon_transparent.png"
                  alt="WEARSY"
                  width={32}
                  height={32}
                  style={{ width: "100%", height: "100%", objectFit: "contain", padding: "3px" }}
                />
              </div>
              <span className="font-heading text-xl font-bold tracking-tight text-white">
                WEARSY<span className="text-gold">.</span>
              </span>
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Hệ sinh thái thời trang thông minh thế hệ mới. Định hình phong cách với Gemini 2.5 AI,
              số hóa tủ đồ và kiểm tra mua sắm bền vững.
            </p>
            <div className="flex items-center gap-2 text-xs text-gold">
              <ShieldCheck className="w-4 h-4" /> Tuân thủ Nghị định 356/2025 & Luật BV Dữ Liệu
            </div>
          </div>

          {/* Omnichannel Links */}
          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Nền Tảng Đa Kênh
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/wardrobe" className="hover:text-gold transition-colors flex items-center gap-2">
                  <Shirt className="w-3.5 h-3.5 text-gold/60" /> Tủ Đồ Số (Web Sync)
                </Link>
              </li>
              <li>
                <Link href="/stylist" className="hover:text-gold transition-colors flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-gold/60" /> AI Stylist Trực Tuyến
                </Link>
              </li>
              <li>
                <Link href="/#download" className="hover:text-gold transition-colors flex items-center gap-2">
                  <Smartphone className="w-3.5 h-3.5 text-gold/60" /> Mobile App (Android APK)
                </Link>
              </li>
            </ul>
          </div>

          {/* AI & Tech */}
          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Công Nghệ Lõi
            </h4>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>Gemini 2.5 Vision & Multimodal</li>
              <li>Cloudinary AI Background Eraser</li>
              <li>NestJS & Render Cloud Backend</li>
              <li>Tỷ Lệ Màu Vàng 60-30-10</li>
            </ul>
          </div>

          {/* Project EXE101 */}
          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Dự Án Khởi Nghiệp
            </h4>
            <p className="text-xs text-neutral-400 leading-relaxed mb-3">
              Môn học <strong>EXE101 - Khởi nghiệp (FA26)</strong> • Trường Đại học FPT. Hướng tới mục tiêu Zero-Waste & Tối ưu Cost Per Wear.
            </p>
            <div className="text-xs text-neutral-500">
              Backend Render: <code className="text-gold/80">https://wearsy-wd0c.onrender.com/v1</code>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div>© 2026 WEARSY Team • All Rights Reserved.</div>
          <div className="flex items-center gap-1">
            Thiết kế theo chuẩn <span className="text-gold font-medium">Wearsy Minimalist Studio</span>
          </div>
        </div>
      </div>
    </footer>
  );
}


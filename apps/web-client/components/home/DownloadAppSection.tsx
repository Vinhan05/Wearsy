"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Smartphone, Download, QrCode, CheckCircle2, ShieldCheck, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function DownloadAppSection() {
  const APK_URL = "https://github.com/Vinhan05/Wearsy/raw/main/releases/apk/wearsy-latest.apk";

  return (
    <section id="download" className="py-24 bg-gradient-to-b from-[#141417] to-obsidian-dark relative overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="max-w-4xl mx-auto rounded-3xl border border-gold/30 bg-gradient-to-br from-[#1C1C20] via-obsidian-card to-[#18181B] p-8 sm:p-12 shadow-[0_0_60px_rgba(197,168,105,0.15)]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left Content */}
            <div className="md:col-span-8 space-y-5">
              <Badge variant="default" className="text-xs uppercase tracking-widest px-3 py-1">
                Ứng Dụng Di Động Android
              </Badge>

              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Tải Ứng Dụng WEARSY APK
              </h2>

              <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
                Trải nghiệm trọn vẹn sức mạnh camera quét tủ đồ AI, định vị thời tiết GPS và phòng thử đồ 
                SmartFit ngay trên thiết bị Android của bạn.
              </p>

              <div className="space-y-2.5 text-xs sm:text-sm text-neutral-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-gold shrink-0" />
                  <span>Bản build hoàn thiện: <strong>wearsy-latest.apk</strong> (Đồng bộ Backend Render)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-gold shrink-0" />
                  <span>Cài đặt trực tiếp 1-chạm không cần thông qua Google Play Store</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Đã kiểm định bảo mật không chứa mã độc, tuân thủ an toàn thông tin</span>
                </div>
              </div>

              {/* Download Buttons */}
              <div className="flex flex-wrap gap-4 pt-4">
                <Button asChild variant="luxury" size="lg" className="shadow-lg">
                  <a href={APK_URL} target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" /> Tải Trực Tiếp (APK)
                  </a>
                </Button>

                <Button asChild variant="outline" size="lg">
                  <a href="https://github.com/Vinhan05/Wearsy" target="_blank" rel="noopener noreferrer">
                    <Github className="w-4 h-4 mr-2" /> GitHub Repository
                  </a>
                </Button>
              </div>
            </div>

            {/* Right QR Box */}
            <div className="md:col-span-4 flex flex-col items-center justify-center p-6 rounded-2xl bg-black/60 border border-white/10 text-center space-y-3">
              <div className="w-40 h-40 bg-white rounded-xl p-2.5 flex items-center justify-center shadow-lg">
                {/* Visual QR Code SVG placeholder */}
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <rect width="100" height="100" fill="white" />
                  {/* Top-left corner */}
                  <rect x="5" y="5" width="30" height="30" fill="black" />
                  <rect x="10" y="10" width="20" height="20" fill="white" />
                  <rect x="15" y="15" width="10" height="10" fill="black" />
                  {/* Top-right corner */}
                  <rect x="65" y="5" width="30" height="30" fill="black" />
                  <rect x="70" y="10" width="20" height="20" fill="white" />
                  <rect x="75" y="15" width="10" height="10" fill="black" />
                  {/* Bottom-left corner */}
                  <rect x="5" y="65" width="30" height="30" fill="black" />
                  <rect x="10" y="70" width="20" height="20" fill="white" />
                  <rect x="15" y="75" width="10" height="10" fill="black" />
                  {/* Pattern dots */}
                  <rect x="42" y="8" width="6" height="6" fill="black" />
                  <rect x="52" y="15" width="6" height="6" fill="black" />
                  <rect x="45" y="25" width="8" height="8" fill="black" />
                  <rect x="15" y="45" width="8" height="8" fill="black" />
                  <rect x="28" y="48" width="6" height="6" fill="black" />
                  <rect x="45" y="45" width="12" height="12" fill="#C5A869" />
                  <rect x="65" y="45" width="6" height="6" fill="black" />
                  <rect x="80" y="48" width="8" height="8" fill="black" />
                  <rect x="45" y="68" width="8" height="8" fill="black" />
                  <rect x="60" y="65" width="6" height="6" fill="black" />
                  <rect x="75" y="75" width="12" height="12" fill="black" />
                </svg>
              </div>
              <div className="text-xs text-neutral-400">
                Quét điện thoại để tải APK nhanh
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


"use client";

import React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RefreshCw, Layers, CheckCircle2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStylistStore } from "@/lib/store/useStylistStore";

export default function StylistPage() {
  const {
    context,
    currentOutfit,
    isGenerating,
    setContext,
    generateOutfit,
  } = useStylistStore();

  const occasions = [
    { id: "work", title: "Công Sở Thanh Lịch", desc: "Blazer, sơ mi, chino chuẩn mực họp hành" },
    { id: "date", title: "Hẹn Hò Lãng Mạn", desc: "Tối giản, tinh tế, thu hút ánh nhìn" },
    { id: "street", title: "Dạo Phố Cuối Tuần", desc: "Layering phóng khoáng, sneaker thoải mái" },
    { id: "party", title: "Dạ Tiệc Studio", desc: "Sang trọng, điểm nhấn tinh tế cao cấp" },
  ];

  const weathers = [
    { id: "mild", label: "Mát Mẻ (24°C)", desc: "Trời thu hoặc phòng máy lạnh" },
    { id: "warm", label: "Nắng Ấm (32°C)", desc: "Mùa hè, chất liệu thoáng mát" },
    { id: "cold", label: "Se Lạnh (18°C)", desc: "Mùa đông, phối nhiều lớp" },
  ];

  const undertones = [
    { id: "warm", label: "Warm (Tone Ấm)", desc: "Hợp vàng đồng, be ấm, nâu đất" },
    { id: "cool", label: "Cool (Tone Lạnh)", desc: "Hợp bạc ánh kim, đen, xanh đậm" },
    { id: "neutral", label: "Neutral (Trung Tính)", desc: "Hợp hầu hết bảng màu thời trang" },
  ];

  return (
    <div className="pt-28 pb-20 min-h-screen bg-[#FAFAFA]">
      <div className="container mx-auto px-6 max-w-6xl">
        {/* Page Header */}
        <div className="max-w-3xl mb-10 space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="default" className="text-[11px] uppercase tracking-widest px-3 py-1">
              Trợ Lý Thời Trang Cá Nhân
            </Badge>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-[#111827] tracking-tight">
            AI Stylist Studio
          </h1>
          <p className="text-[#6B7280] text-sm sm:text-base leading-relaxed">
            Chọn kịch bản xuất hiện, thời tiết và sắc thái da để nhận đề xuất phối màu chuẩn tỷ lệ{" "}
            <strong className="text-[#111827]">60-30-10</strong> tôn vóc dáng người Việt.
          </p>
        </div>

        {/* Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Context Configuration */}
          <div className="lg:col-span-6 space-y-7">
            {/* 1. Occasion */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-[#111827] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#18181B] text-white text-xs flex items-center justify-center font-bold">
                  1
                </span>
                Chọn Ngữ Cảnh & Mục Tiêu Phối Đồ
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {occasions.map((occ) => {
                  const active = context.occasion === occ.id;
                  return (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => setContext({ occasion: occ.id as any })}
                      className={`text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer ${
                        active
                          ? "bg-[#FAF6EE] border-[#8A6728] ring-1 ring-[#8A6728]/30 shadow-xs"
                          : "bg-white border-neutral-200 hover:border-[#18181B]"
                      }`}
                    >
                      <div className={`font-bold text-sm ${active ? "text-[#8A6728]" : "text-[#111827]"}`}>
                        {occ.title}
                      </div>
                      <div className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                        {occ.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Weather */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-[#111827] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#18181B] text-white text-xs flex items-center justify-center font-bold">
                  2
                </span>
                Thời Tiết Hiện Tại
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {weathers.map((w) => {
                  const active = context.weather === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setContext({ weather: w.id as any })}
                      className={`text-center p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                        active
                          ? "bg-[#FAF6EE] border-[#8A6728] ring-1 ring-[#8A6728]/30 text-[#8A6728] shadow-xs"
                          : "bg-white border-neutral-200 text-[#111827] hover:border-[#18181B]"
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-bold">{w.label}</div>
                      <div className="text-[10px] text-[#6B7280] mt-1">{w.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Skin Tone */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-[#111827] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#18181B] text-white text-xs flex items-center justify-center font-bold">
                  3
                </span>
                Sắc Thái Da (Undertone)
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {undertones.map((u) => {
                  const active = context.undertone === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setContext({ undertone: u.id as any })}
                      className={`text-center p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                        active
                          ? "bg-[#FAF6EE] border-[#8A6728] ring-1 ring-[#8A6728]/30 text-[#8A6728] shadow-xs"
                          : "bg-white border-neutral-200 text-[#111827] hover:border-[#18181B]"
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-bold">{u.label}</div>
                      <div className="text-[10px] text-[#6B7280] mt-1">{u.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Button */}
            <Button
              onClick={generateOutfit}
              disabled={isGenerating}
              variant="default"
              size="lg"
              className="w-full text-base font-bold py-7 shadow-md"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                  Đang Phân Tích & Phối Đồ...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Đề Xuất Bộ Trang Phục Ngay
                </>
              )}
            </Button>
          </div>

          {/* Right Column: AI Result Presentation */}
          <div className="lg:col-span-6">
            <div className="rounded-[28px] border border-neutral-200 bg-white overflow-hidden shadow-[0_14px_45px_rgba(24,24,27,0.07)] relative">
              {/* Subtle Studio Scanning Line */}
              <AnimatePresence>
                {isGenerating && (
                  <motion.div
                    initial={{ top: "0%" }}
                    animate={{ top: ["0%", "100%", "0%"] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#8A6728] to-transparent z-20 pointer-events-none"
                  />
                )}
              </AnimatePresence>

              {/* Large Image Showcase */}
              <div className="relative w-full aspect-[3/4] bg-[#ECEAE5]">
                <Image
                  src={currentOutfit.imageUrl}
                  alt={currentOutfit.title}
                  fill
                  quality={95}
                  sizes="(max-width: 1024px) 100vw, 540px"
                  className={`object-cover transition-opacity duration-500 ${
                    isGenerating ? "opacity-40 blur-sm" : "opacity-100"
                  }`}
                />
                <div className="absolute top-5 right-5 z-10">
                  <div className="bg-white/95 backdrop-blur-md px-4 py-1.5 rounded-full border border-neutral-200/80 shadow-sm text-xs sm:text-sm font-bold text-[#8A6728]">
                    Độ Tương Thích: {currentOutfit.matchScore}
                  </div>
                </div>
              </div>

              {/* Breakdown Details */}
              <div className="p-7 sm:p-8 space-y-5 bg-white border-t border-neutral-100">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-[#111827]">
                    {currentOutfit.title}
                  </h2>
                  <p className="text-sm text-[#8A6728] font-semibold mt-1">
                    {currentOutfit.colorHarmony}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F4F4F6] border border-neutral-200/70 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#6B7280] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#8A6728]" /> Phân Tích Phối Đồ:
                  </div>
                  <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                    {currentOutfit.reason}
                  </p>
                </div>

                {/* Outfit Items Checklist */}
                <div>
                  <div className="text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#8A6728]" /> Danh Sách Món Đồ Gợi Ý:
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {currentOutfit.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F4F4F6] border border-neutral-200/60 text-xs font-medium text-[#111827]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#8A6728] shrink-0" />
                        <span className="truncate">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

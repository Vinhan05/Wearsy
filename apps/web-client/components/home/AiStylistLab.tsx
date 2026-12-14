"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStylistStore } from "@/lib/store/useStylistStore";
import { AiStylistContext } from "@/lib/api-client";

const OCCASION_OPTIONS: { id: AiStylistContext["occasion"]; label: string }[] = [
  { id: "work", label: "Công Sở Thanh Lịch" },
  { id: "date", label: "Hẹn Hò Lãng Mạn" },
  { id: "street", label: "Dạo Phố Cuối Tuần" },
  { id: "party", label: "Dạ Tiệc Studio" },
];

const WEATHER_OPTIONS: { id: AiStylistContext["weather"]; label: string }[] = [
  { id: "mild", label: "Mát Mẻ (24°C)" },
  { id: "warm", label: "Nắng Ấm (32°C)" },
  { id: "cold", label: "Se Lạnh (18°C)" },
];

const UNDERTONE_OPTIONS: { id: AiStylistContext["undertone"]; label: string }[] = [
  { id: "warm", label: "Warm (Tone Ấm)" },
  { id: "cool", label: "Cool (Tone Lạnh)" },
  { id: "neutral", label: "Neutral (Trung Tính)" },
];

export function AiStylistLab() {
  const { context, currentOutfit, isGenerating, setContext, generateOutfit } =
    useStylistStore();

  return (
    <section id="ai-lab" className="py-20 bg-white border-t border-neutral-200/70 relative">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F2E8] border border-[#8A6728]/20 text-[11px] font-bold text-[#8A6728] uppercase tracking-wider mb-1">
            Trải Nghiệm Tức Thì
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
            AI Stylist Lab
          </h2>
          <p className="text-[#6B7280] text-sm sm:text-base">
            Chọn ngữ cảnh, thời tiết và sắc thái da để nhận ngay công thức outfit chuẩn Studio.
          </p>
        </div>

        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-[#FAFAFA] p-4 sm:p-10 rounded-[32px] border border-neutral-200/80 shadow-[0_12px_40px_rgba(24,24,27,0.05)]">
          {/* Interactive Pill/Chip Selectors */}
          <div className="lg:col-span-6 space-y-7 sm:space-y-6">
            {/* 1. Occasion Chips */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                1. Ngữ Cảnh Xuất Hiện
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {OCCASION_OPTIONS.map((opt) => {
                  const active = context.occasion === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setContext({ occasion: opt.id })}
                      className={`min-h-12 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold text-left border transition-all cursor-pointer active:scale-[0.98] ${
                        active
                          ? "bg-[#18181B] text-white border-[#18181B] shadow-sm"
                          : "bg-white text-[#374151] border-neutral-200 hover:border-[#18181B]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Weather Chips */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                2. Thời Tiết Hôm Nay
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {WEATHER_OPTIONS.map((opt) => {
                  const active = context.weather === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setContext({ weather: opt.id })}
                      className={`min-h-12 px-3 py-2.5 rounded-2xl text-xs font-semibold text-center border transition-all cursor-pointer active:scale-[0.98] ${
                        active
                          ? "bg-[#18181B] text-white border-[#18181B] shadow-sm"
                          : "bg-white text-[#374151] border-neutral-200 hover:border-[#18181B]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Skin Undertone Chips */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                3. Sắc Thái Da (Undertone)
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {UNDERTONE_OPTIONS.map((opt) => {
                  const active = context.undertone === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setContext({ undertone: opt.id })}
                      className={`min-h-12 px-3 py-2.5 rounded-2xl text-xs font-semibold text-center border transition-all cursor-pointer active:scale-[0.98] ${
                        active
                          ? "bg-[#18181B] text-white border-[#18181B] shadow-sm"
                          : "bg-white text-[#374151] border-neutral-200 hover:border-[#18181B]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              onClick={generateOutfit}
              disabled={isGenerating}
              variant="default"
              size="lg"
              className="relative w-full min-h-14 py-6 text-base font-bold shadow-[0_14px_28px_rgba(24,24,27,0.18)] ring-1 ring-[#18181B]/10 transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 mt-2"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                  Đang Phân Tích Phối Đồ...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Đề Xuất Outfit Ngay
                </>
              )}
            </Button>

            <div className="text-xs text-[#6B7280] pt-2 border-t border-neutral-200/80 text-center sm:text-left">
              Phối màu hài hòa theo tỷ lệ <strong className="text-[#111827]">60-30-10</strong> chuẩn vóc dáng người Việt
            </div>
          </div>

          {/* Result Presentation Card */}
          <div className="lg:col-span-6 rounded-[24px] overflow-hidden border border-neutral-200 bg-white shadow-sm flex flex-col">
            <div className="relative w-full aspect-[3/4] bg-[#ECEAE5] overflow-hidden">
              <Image
                src={currentOutfit.imageUrl}
                alt={currentOutfit.title}
                fill
                quality={95}
                sizes="(max-width: 1024px) 100vw, 500px"
                className={`object-cover transition-all duration-500 ${
                  isGenerating ? "blur-sm opacity-50 scale-[0.98]" : "opacity-100 scale-100"
                }`}
              />
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-neutral-200/80 shadow-sm text-xs font-bold text-[#8A6728]">
                Độ Tương Thích: {currentOutfit.matchScore}
              </div>
            </div>

            <div className="p-6 space-y-2.5 bg-white border-t border-neutral-100">
              <div>
                <h3 className="font-heading font-bold text-xl text-[#111827]">
                  {currentOutfit.title}
                </h3>
                <div className="text-xs text-[#8A6728] font-semibold mt-1">
                  {currentOutfit.colorHarmony}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                {currentOutfit.reason}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

"use client";

import React from "react";
import Image from "next/image";
import { Sparkles, RefreshCw, CheckCircle2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStylistStore } from "@/lib/store/useStylistStore";

export function AiStylistLab() {
  const {
    context,
    currentOutfit,
    isGenerating,
    isBackendConnected,
    setContext,
    generateOutfit,
  } = useStylistStore();

  return (
    <section id="ai-lab" className="py-20 bg-obsidian border-t border-white/5 relative">
      <div className="container mx-auto px-6 max-w-5xl">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-gold uppercase tracking-wider mb-1">
            <Zap className="w-3.5 h-3.5" /> Trải Nghiệm Tức Thì
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white tracking-tight">
            AI Stylist Lab
          </h2>
          <p className="text-neutral-400 text-sm">
            Chọn ngữ cảnh và thời tiết của bạn để nhận ngay công thức outfit chuẩn Studio.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-obsidian-card p-6 sm:p-10 rounded-3xl border border-white/10 shadow-2xl">
          {/* Controls - Minimal, Clean Dropdowns & Inputs */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <label className="text-xs font-semibold text-neutral-300 mb-2 block uppercase tracking-wider">
                1. Ngữ Cảnh Xuất Hiện
              </label>
              <select
                value={context.occasion}
                onChange={(e) => setContext({ occasion: e.target.value as any })}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:border-gold outline-none transition-colors cursor-pointer"
              >
                <option value="work">Công Sở Thanh Lịch</option>
                <option value="date">Hẹn Hò Lãng Mạn</option>
                <option value="street">Dạo Phố Cuối Tuần</option>
                <option value="party">Dạ Tiệc VIP Studio</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-300 mb-2 block uppercase tracking-wider">
                2. Thời Tiết Hôm Nay
              </label>
              <select
                value={context.weather}
                onChange={(e) => setContext({ weather: e.target.value as any })}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:border-gold outline-none transition-colors cursor-pointer"
              >
                <option value="mild">Mát Mẻ (24°C) — Thu / Phòng máy lạnh</option>
                <option value="warm">Nắng Ấm (32°C) — Mùa hè thoáng mát</option>
                <option value="cold">Se Lạnh (18°C) — Mùa đông, layering</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-300 mb-2 block uppercase tracking-wider">
                3. Sắc Thái Da (Undertone)
              </label>
              <select
                value={context.undertone}
                onChange={(e) => setContext({ undertone: e.target.value as any })}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:border-gold outline-none transition-colors cursor-pointer"
              >
                <option value="warm">Warm Tone (Hợp vàng đồng, be ấm, nâu)</option>
                <option value="cool">Cool Tone (Hợp bạc, đen, xanh sapphire)</option>
                <option value="neutral">Neutral Tone (Hợp hầu hết màu)</option>
              </select>
            </div>

            <Button
              onClick={generateOutfit}
              disabled={isGenerating}
              variant="luxury"
              size="lg"
              className="w-full py-6 text-base font-bold shadow-xl mt-2 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                  Gemini AI Đang Phân Tích...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Đề Xuất Outfit Ngay
                </>
              )}
            </Button>

            <div className="flex items-center justify-between text-xs text-neutral-400 pt-2 border-t border-white/5">
              <span>Mô hình: <strong>Gemini 2.5 Flash</strong></span>
              <span className={isBackendConnected ? "text-emerald-400" : "text-gold"}>
                {isBackendConnected ? "● Render Cloud Active" : "○ Studio Engine Active"}
              </span>
            </div>
          </div>

          {/* Result Presentation - Clean & Crisp */}
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-white/10 bg-black/40 flex flex-col">
            <div
              style={{
                position: "relative",
                width: "100%",
                aspectRatio: "3/4",
                overflow: "hidden",
              }}
              className="w-full aspect-[3/4] bg-neutral-900"
            >
              <Image
                src={currentOutfit.imageUrl}
                alt={currentOutfit.title}
                fill
                sizes="(max-width: 1024px) 100vw, 500px"
                style={{ objectFit: "cover" }}
                className={`transition-all duration-500 ${
                  isGenerating ? "blur-sm opacity-40 scale-98" : "opacity-100 scale-100"
                }`}
              />
              <div className="absolute top-4 right-4 bg-black/75 backdrop-blur-md px-3 py-1 rounded-full border border-gold/40 text-xs font-bold text-gold">
                Độ Tương Thích: {currentOutfit.matchScore}
              </div>
            </div>

            <div className="p-6 space-y-3 bg-[#1A1A1E]">
              <div>
                <h3 className="font-heading font-bold text-xl text-white">
                  {currentOutfit.title}
                </h3>
                <div className="text-xs text-gold font-medium mt-1">
                  {currentOutfit.colorHarmony}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                {currentOutfit.reason}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

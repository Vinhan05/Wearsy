"use client";

import React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RefreshCw, Layers, CheckCircle2, Cloud, History, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStylistStore } from "@/lib/store/useStylistStore";

export default function StylistPage() {
  const {
    context,
    currentOutfit,
    isGenerating,
    isBackendConnected,
    history,
    setContext,
    generateOutfit,
  } = useStylistStore();

  const occasions = [
    { id: "work", title: "Công Sở Thanh Lịch", desc: "Blazer, sơ mi, chino, chuẩn mực họp hành" },
    { id: "date", title: "Hẹn Hò Lãng Mạn", desc: "Tối giản, tinh tế, thu hút ánh nhìn" },
    { id: "street", title: "Dạo Phố Cuối Tuần", desc: "Layering phóng khoáng, sneaker thoải mái" },
    { id: "party", title: "Dạ Tiệc VIP Studio", desc: "Sang trọng, ánh kim hoàng gia cao cấp" },
  ];

  const weathers = [
    { id: "mild", label: "Mát Mẻ (24°C)", desc: "Trời thu hoặc phòng máy lạnh" },
    { id: "warm", label: "Nắng Ấm (32°C)", desc: "Mùa hè, vải thoáng mát" },
    { id: "cold", label: "Se Lạnh (18°C)", desc: "Mùa đông, cần kỹ thuật Layering" },
  ];

  const undertones = [
    { id: "warm", label: "Warm (Tone Ấm)", desc: "Hợp vàng đồng, be ấm, nâu đất" },
    { id: "cool", label: "Cool (Tone Lạnh)", desc: "Hợp bạc ánh kim, đen, xanh sapphire" },
    { id: "neutral", label: "Neutral (Trung Tính)", desc: "Hợp hầu hết bảng màu thời trang" },
  ];

  return (
    <div className="pt-28 pb-20 min-h-screen bg-[#0D0D10]">
      <div className="container mx-auto px-6">
        {/* Page Header */}
        <div className="max-w-3xl mb-12 space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="default" className="text-xs uppercase tracking-widest px-3 py-1">
              Trợ Lý Thời Trang AI Đa Kênh
            </Badge>
            {isBackendConnected && (
              <Badge variant="online" className="text-[11px]">
                Render Cloud Live
              </Badge>
            )}
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            AI Stylist Studio
          </h1>
          <p className="text-neutral-400 text-base leading-relaxed">
            Hệ thống phân tích ngữ cảnh thời gian thực kết nối với <strong>Gemini 2.5 Flash API</strong>.
            Lựa chọn kịch bản xuất hiện để nhận đề xuất trang phục phối màu vàng 60-30-10.
          </p>
        </div>

        {/* Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Context Configuration */}
          <div className="lg:col-span-6 space-y-8">
            {/* 1. Occasion */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-white/90 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-gold/20 text-gold text-xs flex items-center justify-center font-bold">1</span>
                Chọn Ngữ Cảnh & Mục Tiêu Phối Đồ:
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
                          ? "bg-gold/15 border-gold shadow-[0_0_20px_rgba(197,168,105,0.25)]"
                          : "bg-obsidian-card border-white/10 hover:border-white/20"
                      }`}
                    >
                      <div className={`font-semibold text-sm ${active ? "text-gold" : "text-white"}`}>
                        {occ.title}
                      </div>
                      <div className="text-xs text-neutral-400 mt-1 leading-relaxed">
                        {occ.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Weather */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-white/90 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-gold/20 text-gold text-xs flex items-center justify-center font-bold">2</span>
                Thời Tiết Hiện Tại:
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {weathers.map((w) => {
                  const active = context.weather === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setContext({ weather: w.id as any })}
                      className={`text-center p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                        active
                          ? "bg-gold/15 border-gold text-gold font-bold shadow-md"
                          : "bg-obsidian-card border-white/10 text-white/70 hover:text-white"
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-semibold">{w.label}</div>
                      <div className="text-[10px] text-neutral-400 mt-0.5">{w.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Skin Tone */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-white/90 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-gold/20 text-gold text-xs flex items-center justify-center font-bold">3</span>
                Sắc Thái Da (Undertone):
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {undertones.map((u) => {
                  const active = context.undertone === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setContext({ undertone: u.id as any })}
                      className={`text-center p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                        active
                          ? "bg-gold/15 border-gold text-gold font-bold shadow-md"
                          : "bg-obsidian-card border-white/10 text-white/70 hover:text-white"
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-semibold">{u.label}</div>
                      <div className="text-[10px] text-neutral-400 mt-0.5">{u.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Button */}
            <Button
              onClick={generateOutfit}
              disabled={isGenerating}
              variant="luxury"
              size="lg"
              className="w-full text-base font-bold py-7 shadow-2xl"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                  Gemini AI Đang Phân Tích & Phối Đồ...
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
            <div className="rounded-3xl border border-white/15 bg-obsidian-card overflow-hidden shadow-2xl relative">
              {/* Laser Scanning Animation */}
              <AnimatePresence>
                {isGenerating && (
                  <motion.div
                    initial={{ top: "0%" }}
                    animate={{ top: ["0%", "100%", "0%"] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-gold to-transparent shadow-[0_0_20px_#C5A869] z-20 pointer-events-none"
                  />
                )}
              </AnimatePresence>

              {/* Large Image Showcase */}
              <div className="relative w-full aspect-[4/5] bg-black">
                <Image
                  src={currentOutfit.imageUrl}
                  alt={currentOutfit.title}
                  fill
                  className={`object-cover transition-opacity duration-500 ${
                    isGenerating ? "opacity-30 blur-sm" : "opacity-100"
                  }`}
                />
                <div className="absolute top-5 right-5 z-10">
                  <Badge variant="default" className="text-sm font-bold py-1.5 px-4 shadow-xl">
                    Độ Tương Thích: {currentOutfit.matchScore}
                  </Badge>
                </div>
              </div>

              {/* Breakdown Details */}
              <div className="p-8 space-y-5 bg-gradient-to-b from-obsidian-card to-[#151518]">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-white">
                    {currentOutfit.title}
                  </h2>
                  <p className="text-sm text-gold font-semibold mt-1">
                    {currentOutfit.colorHarmony}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-gold" /> Phân Tích Chuyên Môn Từ AI:
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                    {currentOutfit.reason}
                  </p>
                </div>

                {/* Outfit Items Checklist */}
                <div>
                  <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-gold" /> Danh Sách Món Đồ Cấu Thành:
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {currentOutfit.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white/90"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-gold shrink-0" />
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


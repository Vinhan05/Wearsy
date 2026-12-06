"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  const highlights = [
    "Số hóa tủ đồ thực tế",
    "Phối màu 60-30-10",
    "Đồng bộ Web & App",
  ];

  return (
    <section className="relative pt-28 pb-16 sm:pt-32 sm:pb-24 bg-gradient-to-b from-white via-[#FAFAFA] to-[#F4F4F6] overflow-hidden">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Editorial Headline, Subheadline, CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F7F2E8] border border-[#8A6728]/25 text-[#8A6728] text-[11px] font-bold uppercase tracking-widest">
              Wearsy Minimalist Studio
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#111827] leading-[1.15] tracking-tight">
              Tủ đồ của bạn,{" "}
              <br />
              <span className="text-[#8A6728]">đúng thời điểm.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#6B7280] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Số hóa tủ đồ thực tế, nhận gợi ý trang phục theo thời tiết và vóc dáng người Việt.
              Không còn băn khoăn &ldquo;Hôm nay mặc gì?&rdquo; mỗi khi bước ra ngoài.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <Button asChild variant="default" size="lg" className="w-full sm:w-auto shadow-md">
                <Link href="#ai-lab">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Thử AI Stylist Ngay
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link href="/wardrobe">
                  Xem Thanh Treo 3D
                </Link>
              </Button>
            </div>

            {/* 3 Minimalist Value Highlights */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs sm:text-sm text-[#374151]">
              {highlights.map((label) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#18181B] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                  <span className="font-medium">{label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Editorial Lookbook Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[390px] aspect-[3/4] rounded-[32px] overflow-hidden border border-neutral-200/80 shadow-[0_24px_60px_rgba(24,24,27,0.12)] group bg-[#ECEAE5]">
              <Image
                src="/assets/images/real_hero_vietnamese_chic.jpg"
                alt="Người Việt diện outfit tối giản chuẩn vóc dáng gợi ý bởi WEARSY"
                fill
                priority
                quality={95}
                sizes="(max-width: 768px) 92vw, 400px"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />

              {/* Frosted White Editorial Caption */}
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-white/70 shadow-lg text-left">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6728]">
                  Chic Minimalist Monochrome
                </div>
                <div className="text-xs sm:text-[13px] font-semibold text-[#111827] mt-0.5">
                  Blazer Dạ Be & Quần Suông • Tỷ lệ 60-30-10 tôn dáng người Việt
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

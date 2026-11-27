"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center pt-28 pb-16 overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#09090B] via-[#141417] to-[#0D0D10] -z-10" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gold/10 rounded-full blur-[140px] pointer-events-none -z-10" />

      <div className="container mx-auto px-6 max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6"
        >
          {/* Headline - Punchy & Direct */}
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-[1.15] tracking-tight">
            Tủ đồ của bạn,{" "}
            <br />
            <span className="bg-gradient-to-r from-gold via-[#E5D4B2] to-gold bg-clip-text text-transparent">
              đúng thời điểm.
            </span>
          </h1>

          {/* Subheadline - Human Tone, No Buzzwords */}
          <p className="text-base sm:text-lg text-neutral-300 max-w-2xl mx-auto leading-relaxed">
            Số hóa tủ đồ thực tế, nhận gợi ý trang phục theo thời tiết và vóc dáng người Việt. 
            Không còn băn khoăn &ldquo;Hôm nay mặc gì?&rdquo; mỗi khi bước ra ngoài.
          </p>

          {/* Single Focused CTA Button */}
          <div className="pt-2 flex justify-center">
            <Button asChild variant="luxury" size="lg" className="shadow-[0_0_30px_rgba(197,168,105,0.35)] px-8 py-6 text-base">
              <Link href="#ai-lab">
                <Sparkles className="w-4 h-4 mr-2" />
                Thử Nghiệm AI Stylist Ngay <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </motion.div>

        {/* Real Human Outfit Showcase Photo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          style={{
            position: "relative",
            width: "100%",
            maxWidth: "380px",
            aspectRatio: "3/4",
            margin: "0 auto",
          }}
          className="mt-12 w-full max-w-[380px] aspect-[3/4] rounded-3xl overflow-hidden border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.6)] group bg-[#16161A]"
        >
          <Image
            src="/assets/images/real_hero_vietnamese_chic.jpg"
            alt="Người Việt diện outfit tối giản chuẩn vóc dáng gợi ý bởi WEARSY"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 380px"
            style={{ objectFit: "cover" }}
            className="group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

          {/* Minimal Caption Badge */}
          <div className="absolute bottom-5 left-5 right-5 p-3.5 rounded-2xl bg-black/80 backdrop-blur-md border border-white/15 text-left">
            <div className="text-xs font-semibold text-gold">Chic Minimalist Monochrome</div>
            <div className="text-[11px] text-neutral-300">
              Blazer Dạ Be & Quần Suông • Công thức 60-30-10 tôn dáng người Việt
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

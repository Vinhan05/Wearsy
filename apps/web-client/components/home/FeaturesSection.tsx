"use client";

import React from "react";
import { Camera, Sparkles, ShoppingBag } from "lucide-react";

export function FeaturesSection() {
  const features = [
    {
      icon: Camera,
      title: "Số Hóa Tủ Đồ 1 Chạm",
      desc: "Chụp ảnh trang phục thực tế của bạn. AI tự động tách nền, phân loại món đồ và lưu trữ đồng bộ lên đám mây.",
      highlight: true,
    },
    {
      icon: Sparkles,
      title: "AI Stylist Theo Vóc Dáng",
      desc: "Gợi ý phối đồ chuẩn xác theo thời tiết và tỷ lệ cơ thể người Việt. Ứng dụng quy tắc phối màu chuẩn 60-30-10.",
      highlight: false,
    },
    {
      icon: ShoppingBag,
      title: "Smart Shopping Check",
      desc: "Chấm điểm độ tương thích của món đồ định mua với tủ đồ sẵn có. Tránh mua sắm lãng phí và trùng lặp phong cách.",
      highlight: false,
    },
  ];

  return (
    <section id="features" className="py-20 bg-[#121214] border-t border-white/5">
      <div className="container mx-auto px-6 max-w-5xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
            3 Giá Trị Cốt Lõi Của WEARSY
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base">
            Tập trung giải quyết triệt để vấn đề thời trang cá nhân thường nhật một cách đơn giản, tinh tế.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className={`p-7 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                  item.highlight
                    ? "border-gold/50 bg-gradient-to-b from-gold/10 to-transparent shadow-[0_0_30px_rgba(197,168,105,0.1)]"
                    : "border-white/10 bg-white/5 hover:border-white/20"
                }`}
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-gold/15 text-gold flex items-center justify-center mb-5 border border-gold/20">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-white mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-neutral-400 text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

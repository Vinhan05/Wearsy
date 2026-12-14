"use client";

import React from "react";
import { motion } from "framer-motion";
import { Camera, Sparkles, ShoppingBag } from "lucide-react";

export function FeaturesSection() {
  const features = [
    {
      icon: Camera,
      title: "Số Hóa Tủ Đồ 1 Chạm",
      desc: "Chụp ảnh trang phục thực tế của bạn. Hệ thống tự động tách nền sạch sẽ, phân loại món đồ và đồng bộ giữa App và Web.",
      highlight: true,
    },
    {
      icon: Sparkles,
      title: "AI Stylist Theo Vóc Dáng",
      desc: "Gợi ý phối đồ chuẩn xác theo thời tiết, ngữ cảnh và tỷ lệ cơ thể người Việt dựa trên quy tắc phối màu 60-30-10.",
      highlight: false,
    },
    {
      icon: ShoppingBag,
      title: "Smart Shopping Check",
      desc: "Chấm điểm độ tương thích của món đồ định mua với tủ đồ sẵn có, giúp bạn tránh mua sắm lãng phí và trùng lặp.",
      highlight: false,
    },
  ];

  return (
    <section id="features" className="py-20 bg-white border-t border-neutral-200/70">
      <div className="container mx-auto px-6 max-w-6xl">
        <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.5 }} className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight mb-3">
            3 Giá Trị Cốt Lõi Của WEARSY
          </h2>
          <p className="text-[#6B7280] text-sm sm:text-base">
            Giải quyết gọn gàng bài toán mặc đẹp mỗi ngày từ chính những trang phục bạn đang sở hữu.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`p-7 rounded-[28px] border transition-all duration-300 flex flex-col justify-between ${
                  item.highlight
                    ? "bg-[#FAF6EE]/60 border-[#8A6728]/35 shadow-[0_10px_30px_rgba(138,103,40,0.08)]"
                    : "bg-[#FAFAFA] hover:bg-white border-neutral-200/80 hover:shadow-[0_10px_28px_rgba(24,24,27,0.06)]"
                }`}
              >
                <div>
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${
                      item.highlight
                        ? "bg-[#18181B] text-white shadow-sm"
                        : "bg-white text-[#18181B] border border-neutral-200"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-[#111827] mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-[#6B7280] text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Shirt, RefreshCw, Smartphone, Monitor, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWardrobeStore } from "@/lib/store/useWardrobeStore";

export function WardrobeSyncPreview() {
  const { items, selectedCategory, setCategory } = useWardrobeStore();

  const categories = [
    { id: "all", label: "Tất Cả" },
    { id: "outerwear", label: "Áo Khoác / Blazer" },
    { id: "top", label: "Áo Sơ Mi / Thun" },
    { id: "bottom", label: "Quần / Chino" },
    { id: "shoes", label: "Giày / Sneaker" },
  ];

  const filteredItems =
    selectedCategory === "all"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  return (
    <section className="py-24 bg-[#141417] border-t border-white/5 relative">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-3">
            <Badge variant="default" className="text-xs uppercase tracking-widest px-3 py-1">
              Đồng Bộ Đa Nền Tảng (Omnichannel)
            </Badge>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Tủ Đồ Kỹ Thuật Số Của Bạn
            </h2>
            <p className="text-neutral-400 text-sm sm:text-base max-w-xl">
              Chụp ảnh số hóa trên điện thoại, xem và quản lý trên máy tính màn hình lớn. 
              Dữ liệu được lưu trữ tập trung trên <strong>Render Cloud PostgreSQL</strong>.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link href="/wardrobe">
                Xem Toàn Bộ Tủ Đồ <ArrowRight className="w-4 h-4 ml-1.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`text-xs sm:text-sm font-medium px-4 py-2 rounded-full whitespace-nowrap transition-all duration-200 cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-gold text-obsidian font-bold shadow-md"
                  : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/10"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Wardrobe Items Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="group rounded-2xl border border-white/10 bg-obsidian-card p-4 hover:border-gold/50 transition-all duration-300 flex flex-col justify-between"
            >
              {/* Image Box */}
              <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-black/40 border border-white/5 mb-3 flex items-center justify-center p-3">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2.5 right-2.5">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/20 inline-block shadow-sm"
                    style={{ backgroundColor: item.colorHex }}
                    title={item.colorName}
                  />
                </div>
              </div>

              {/* Item Info */}
              <div className="space-y-1.5">
                <div className="text-[11px] text-gold font-medium uppercase tracking-wider">
                  {item.category}
                </div>
                <h4 className="font-medium text-sm text-white truncate" title={item.name}>
                  {item.name}
                </h4>
                <div className="flex items-center justify-between text-xs text-neutral-400 pt-1 border-t border-white/5">
                  <span>Mặc: {item.wearCount || 0} lần</span>
                  <span className="text-white/60">{item.season}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}


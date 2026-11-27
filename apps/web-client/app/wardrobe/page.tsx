"use client";

import React from "react";
import Image from "next/image";
import Link from "next/image";
import { motion } from "framer-motion";
import { Shirt, Search, Plus, Filter, Smartphone, Check, Sparkles, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWardrobeStore } from "@/lib/store/useWardrobeStore";

export default function WardrobePage() {
  const { items, selectedCategory, searchQuery, setCategory, setSearchQuery } =
    useWardrobeStore();

  const categories = [
    { id: "all", label: "Tất Cả Trang Phục" },
    { id: "outerwear", label: "Áo Khoác / Blazer" },
    { id: "top", label: "Áo Sơ Mi / Áo Thun" },
    { id: "bottom", label: "Quần / Chino / Jeans" },
    { id: "shoes", label: "Giày / Sneaker" },
  ];

  const filteredItems = items.filter((item) => {
    const matchCategory =
      selectedCategory === "all" || item.category === selectedCategory;
    const matchSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.colorName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="pt-28 pb-20 min-h-screen bg-[#0D0D10]">
      <div className="container mx-auto px-6">
        {/* Header Banner */}
        <div className="rounded-3xl border border-white/10 bg-gradient-to-r from-obsidian-card via-[#202025] to-obsidian-card p-8 sm:p-12 mb-10 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="text-xs uppercase tracking-wider">
                Đồng Bộ Đám Mây
              </Badge>
              <Badge variant="online" className="text-[11px]">
                Render Cloud Live
              </Badge>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Tủ Đồ Kỹ Thuật Số (Digital Wardrobe)
            </h1>
            <p className="text-neutral-400 text-sm max-w-xl">
              Quản lý toàn bộ trang phục đã được số hóa qua Mobile App. Tự động tính số lần mặc,
              tối ưu hóa Cost-Per-Wear (CPW) và hỗ trợ AI phối đồ chuẩn xác.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button asChild variant="luxury" size="sm">
              <a href="/#download">
                <Smartphone className="w-4 h-4 mr-2" /> Chụp Thêm Đồ Trên App
              </a>
            </Button>
          </div>
        </div>

        {/* Controls Bar (Search & Categories) */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-8">
          {/* Categories Tab */}
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 no-scrollbar">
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

          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm theo tên, màu..."
              className="w-full pl-10 pr-4 py-2 bg-obsidian-card border border-white/10 rounded-full text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-gold transition-colors"
            />
          </div>
        </div>

        {/* Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 border border-white/10 rounded-3xl bg-obsidian-card p-8">
            <Shirt className="w-12 h-12 text-gold/40 mx-auto mb-3" />
            <h3 className="font-heading text-lg font-bold text-white mb-1">
              Không tìm thấy trang phục phù hợp
            </h3>
            <p className="text-sm text-neutral-400">
              Thử tìm kiếm với từ khóa khác hoặc chuyển sang danh mục khác.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="group rounded-2xl border border-white/10 bg-obsidian-card p-5 hover:border-gold/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-black/40 border border-white/5 mb-4 flex items-center justify-center p-4">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2 py-1 rounded-full border border-white/10">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <span className="text-[10px] text-white/90">{item.colorName}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] text-gold font-semibold uppercase tracking-wider">
                    {item.category}
                  </div>
                  <h3 className="font-heading text-base font-bold text-white truncate" title={item.name}>
                    {item.name}
                  </h3>
                  <p className="text-xs text-neutral-400 line-clamp-1">
                    {item.stylePersona}
                  </p>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-neutral-400">
                    <span>Đã mặc: <strong className="text-white">{item.wearCount || 0}</strong> lần</span>
                    <span className="text-gold/80">{item.season}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


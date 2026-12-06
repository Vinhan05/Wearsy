"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Shirt, Search, Sparkles, LayoutGrid, GalleryHorizontalEnd } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWardrobeStore } from "@/lib/store/useWardrobeStore";
import { InteractiveWardrobeRail } from "@/components/wardrobe/InteractiveWardrobeRail";

export default function WardrobePage() {
  const {
    items,
    selectedCategory,
    searchQuery,
    setCategory,
    setSearchQuery,
    incrementWearCount,
  } = useWardrobeStore();

  const [viewMode, setViewMode] = useState<"rail" | "grid">("rail");

  const categories = [
    { id: "all", label: "Tất Cả Trang Phục" },
    { id: "outerwear", label: "Áo Khoác / Blazer" },
    { id: "top", label: "Áo Sơ Mi / Áo Thun" },
    { id: "bottom", label: "Quần / Chino / Váy" },
    { id: "shoes", label: "Giày / Sneaker" },
    { id: "accessory", label: "Phụ Kiện" },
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
    <div className="pt-28 pb-20 min-h-screen bg-[#FAFAFA]">
      <div className="container mx-auto px-6 max-w-6xl">
        {/* Header Banner */}
        <div className="rounded-[32px] border border-neutral-200/80 bg-white p-8 sm:p-10 mb-8 shadow-[0_10px_35px_rgba(24,24,27,0.05)] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="text-[11px] uppercase tracking-wider">
                Tủ Đồ Thông Minh • Đồng Bộ App
              </Badge>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
              Tủ Đồ Kỹ Thuật Số
            </h1>
            <p className="text-[#6B7280] text-sm sm:text-base max-w-xl leading-relaxed">
              Quản lý toàn bộ trang phục đã được số hóa từ Mobile App. Theo dõi tần suất mặc,
              tối ưu Cost-Per-Wear và kết nối trực tiếp với trợ lý phối đồ AI.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button asChild variant="default" size="sm">
              <Link href="/stylist">
                <Sparkles className="w-4 h-4 mr-2" /> Phối Đồ AI Stylist
              </Link>
            </Button>
          </div>
        </div>

        {/* Controls Bar (Search, Categories & View Switcher) */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center mb-8">
          {/* Categories Tab */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`text-xs sm:text-sm font-medium px-4 py-2 rounded-full whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-[#18181B] text-white font-semibold shadow-sm"
                    : "bg-white text-[#6B7280] hover:text-[#111827] hover:border-[#18181B] border border-neutral-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* View Mode Toggle: Thanh Treo 3D / Lưới Thẻ */}
            <div className="inline-flex p-1 rounded-full bg-white border border-neutral-200 shadow-xs self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setViewMode("rail")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "rail"
                    ? "bg-[#18181B] text-white shadow-xs"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                <GalleryHorizontalEnd className="w-3.5 h-3.5" />
                <span>Thanh Treo 3D</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#18181B] text-white shadow-xs"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Lưới Thẻ</span>
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm theo tên, màu..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-neutral-200 rounded-full text-sm text-[#111827] placeholder-neutral-400 focus:outline-none focus:border-[#18181B] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Wardrobe Display */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 border border-neutral-200/80 rounded-3xl bg-white p-8 shadow-xs">
            <Shirt className="w-12 h-12 text-[#8A6728]/50 mx-auto mb-3" />
            <h3 className="font-heading text-lg font-bold text-[#111827] mb-1">
              Không tìm thấy trang phục phù hợp
            </h3>
            <p className="text-sm text-[#6B7280]">
              Thử tìm kiếm với từ khóa khác hoặc chuyển sang danh mục khác.
            </p>
          </div>
        ) : viewMode === "rail" ? (
          <InteractiveWardrobeRail
            items={filteredItems}
            onIncrementWear={incrementWearCount}
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="group rounded-[24px] border border-neutral-200/80 bg-white p-4 hover:border-[#8A6728]/50 hover:shadow-[0_12px_32px_rgba(24,24,27,0.08)] transition-all duration-300 flex flex-col justify-between"
              >
                <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-[#ECEAE5] border border-neutral-100 mb-4">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 220px, 320px"
                    quality={95}
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full border border-neutral-200/80 shadow-xs">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block border border-neutral-300"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <span className="text-[10px] text-[#111827] font-semibold">{item.colorName}</span>
                  </div>
                </div>

                <div className="space-y-1.5 px-1">
                  <div className="text-[11px] text-[#8A6728] font-bold uppercase tracking-wider">
                    {item.category}
                  </div>
                  <h3 className="font-heading text-base font-bold text-[#111827] truncate" title={item.name}>
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#6B7280] line-clamp-1">
                    {item.stylePersona}
                  </p>

                  <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-xs text-[#6B7280]">
                    <span>Đã mặc: <strong className="text-[#111827]">{item.wearCount || 0}</strong> lần</span>
                    <span className="text-[#8A6728] font-medium">{item.season}</span>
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

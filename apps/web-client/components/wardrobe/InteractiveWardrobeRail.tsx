"use client";

import React, { useEffect, useId, useRef, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  Pause,
  Play,
  Plus,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { WardrobeItem } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface InteractiveWardrobeRailProps {
  items: WardrobeItem[];
  onIncrementWear?: (id: string) => void;
  title?: string;
  subtitle?: string;
  showWardrobeLink?: boolean;
}

interface SpringState {
  angle: number;
  velocity: number;
}

const CATEGORY_LABELS: Record<WardrobeItem["category"], string> = {
  outerwear: "Áo Khoác / Blazer",
  top: "Áo Sơ Mi / Thun",
  bottom: "Quần / Chân Váy",
  shoes: "Giày / Sneaker",
  accessory: "Phụ Kiện",
};

export function InteractiveWardrobeRail({
  items,
  onIncrementWear,
  title = "Thanh Treo Tủ Đồ Tương Tác 3D",
  subtitle = "Di chuột dọc thanh treo để xoay và tách móc đồ tự nhiên • Nhấn vào từng món để xem chi tiết",
  showWardrobeLink = false,
}: InteractiveWardrobeRailProps) {
  const modalTitleId = useId();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const springsRef = useRef<SpringState[]>([]);
  const lastPointerRef = useRef<{ x: number; time: number } | null>(null);
  const pointerImpulseRef = useRef<number>(0);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [motionPaused, setMotionPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const selectedItem =
    selectedItemId !== null
      ? items.find((item) => item.id === selectedItemId) || null
      : null;

  const selectedModalIndex =
    selectedItem !== null
      ? items.findIndex((item) => item.id === selectedItem.id)
      : -1;

  // Detect OS reduced-motion preference
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  // Keep spring array length aligned with items
  useEffect(() => {
    springsRef.current = items.map(
      (_, idx) => springsRef.current[idx] || { angle: 0, velocity: 0 }
    );
  }, [items]);

  // Spring-physics pendulum loop on compositor transform (rotateZ only)
  useEffect(() => {
    const isMotionDisabled = motionPaused || prefersReducedMotion;

    if (isMotionDisabled) {
      swingRefs.current.forEach((el, idx) => {
        if (el) {
          el.style.transform = "rotateZ(0deg)";
        }
        if (springsRef.current[idx]) {
          springsRef.current[idx].angle = 0;
          springsRef.current[idx].velocity = 0;
        }
      });
      return;
    }

    let rafId = 0;
    const stiffness = 0.08;
    const damping = 0.86;

    const tick = (now: number) => {
      const globalImpulse = pointerImpulseRef.current;
      pointerImpulseRef.current *= 0.82;

      items.forEach((_, idx) => {
        const spring =
          springsRef.current[idx] ||
          (springsRef.current[idx] = { angle: 0, velocity: 0 });

        const isActive = activeIndex === idx;
        const ambientWave = isActive
          ? 0
          : Math.sin(now * 0.0022 + idx * 0.85) * 1.1;

        const targetAngle = isActive ? 0 : ambientWave;
        const distFromActive =
          activeIndex !== null ? Math.abs(idx - activeIndex) : 99;
        const proximityFactor =
          activeIndex !== null ? Math.max(0.25, 1 - distFromActive * 0.18) : 0.65;

        if (!isActive && Math.abs(globalImpulse) > 0.01) {
          spring.velocity += globalImpulse * proximityFactor * 0.14;
        }

        const force = (targetAngle - spring.angle) * stiffness;
        spring.velocity = (spring.velocity + force) * damping;
        spring.angle = Math.max(-9, Math.min(9, spring.angle + spring.velocity));

        const el = swingRefs.current[idx];
        if (el) {
          el.style.transform = `rotateZ(${spring.angle.toFixed(2)}deg)`;
        }
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [items, activeIndex, motionPaused, prefersReducedMotion]);

  // Pointer velocity tracking across the rail stage
  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (motionPaused || prefersReducedMotion) return;
    const now = performance.now();
    const prev = lastPointerRef.current;

    if (prev) {
      const dt = Math.max(8, now - prev.time);
      const vx = ((e.clientX - prev.x) / dt) * 16;
      const clampedVx = Math.max(-8, Math.min(8, vx));
      pointerImpulseRef.current = clampedVx;
    }

    lastPointerRef.current = { x: e.clientX, time: now };
  };

  const handleStagePointerLeave = () => {
    lastPointerRef.current = null;
    setActiveIndex(null);
  };

  // Native <dialog> management + Safari closedby="any" fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setSelectedItemId(null);
    };

    dialog.addEventListener("close", handleClose);

    // Mandatory fallback for browsers lacking <dialog closedby="any">
    let cleanupFallback: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback?.();
    };
  }, []);

  const openItemDialog = useCallback((item: WardrobeItem) => {
    setSelectedItemId(item.id);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const closeItemDialog = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    }
    setSelectedItemId(null);
  }, []);

  const stepModalItem = (direction: -1 | 1) => {
    if (items.length === 0 || selectedModalIndex === -1) return;
    const nextIdx = (selectedModalIndex + direction + items.length) % items.length;
    setSelectedItemId(items[nextIdx].id);
  };

  const scrollRail = (direction: -1 | 1) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollBy({
      left: direction * 300,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  // Neighbor parting offset when an item is hovered/focused
  const getPartingTranslateX = (idx: number): number => {
    if (activeIndex === null || activeIndex === idx) return 0;
    const diff = idx - activeIndex;
    const absDiff = Math.abs(diff);
    const magnitude = Math.max(8, 24 - (absDiff - 1) * 4);
    return diff < 0 ? -magnitude : magnitude;
  };

  return (
    <div className="relative rounded-[32px] border border-neutral-200/90 bg-white p-6 sm:p-8 shadow-[0_12px_40px_rgba(24,24,27,0.06)] overflow-hidden">
      {/* Subtle warm boutique top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[560px] h-[240px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(138,103,40,0.08)_0%,rgba(138,103,40,0.02)_55%,transparent_75%)]"
      />

      {/* Toolbar Header */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Badge variant="default" className="text-[10px] uppercase tracking-widest">
              Tủ Đồ Showroom 3D
            </Badge>
            <span className="text-xs text-[#6B7280] font-medium">
              {items.length} món trên giá treo
            </span>
          </div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280] max-w-2xl">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Accessible pause/play motion control (WCAG 2.2.2) */}
          <button
            type="button"
            onClick={() => setMotionPaused((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-[#F4F4F6] hover:bg-[#E4E4E7] text-[#111827] border border-neutral-200 transition-colors cursor-pointer"
          >
            {motionPaused ? (
              <>
                <Play className="w-3.5 h-3.5 text-[#8A6728]" />
                <span>Bật hiệu ứng lắc</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-[#8A6728]" />
                <span>Tạm dừng lắc</span>
              </>
            )}
          </button>

          {/* Horizontal rail navigation buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label="Cuộn thanh treo sang trái"
              className="w-9 h-9 rounded-full bg-[#F4F4F6] hover:bg-[#E4E4E7] border border-neutral-200 flex items-center justify-center text-[#111827] hover:text-[#8A6728] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Cuộn thanh treo sang phải"
              className="w-9 h-9 rounded-full bg-[#F4F4F6] hover:bg-[#E4E4E7] border border-neutral-200 flex items-center justify-center text-[#111827] hover:text-[#8A6728] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {showWardrobeLink && (
            <Button asChild variant="outline" size="sm">
              <Link href="/wardrobe">
                Mở Tủ Đồ Đầy Đủ <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Interactive Rail Stage */}
      <div
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
        className="relative pt-6 pb-2 rounded-2xl bg-gradient-to-b from-[#FAFAFA] to-[#F4F4F6]/60 border border-neutral-200/70"
      >
        {/* Left & Right Vertical Stanchion Posts */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute left-2 top-6 bottom-6 w-1.5 rounded-full bg-gradient-to-b from-[#B69454]/80 via-[#8A6728]/30 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute right-2 top-6 bottom-6 w-1.5 rounded-full bg-gradient-to-b from-[#B69454]/80 via-[#8A6728]/30 to-transparent"
        />

        {/* Brushed Brass Horizontal Rail Bar */}
        <div className="relative mx-3 sm:mx-5 z-10">
          <div
            aria-hidden="true"
            className="h-3.5 w-full rounded-full wardrobe-rail-bar"
          />
          <div
            aria-hidden="true"
            className="absolute -left-1.5 -top-0.5 w-4 h-4 rounded-full bg-[#B69454] border-2 border-white shadow-sm"
          />
          <div
            aria-hidden="true"
            className="absolute -right-1.5 -top-0.5 w-4 h-4 rounded-full bg-[#B69454] border-2 border-white shadow-sm"
          />
        </div>

        {/* Scrollable 3D Hanging Track (-mt-[18px] anchors hooks over the rail bar) */}
        <div
          ref={scrollContainerRef}
          className="relative z-20 overflow-x-auto no-scrollbar -mt-[18px] pb-12"
        >
          <div className="wardrobe-perspective w-max mx-auto flex items-start gap-4 sm:gap-5 px-6 sm:px-10">
            {items.map((item, idx) => {
              const isActive = activeIndex === idx;
              const partingX = getPartingTranslateX(idx);

              return (
                <div
                  key={item.id}
                  style={{
                    transform: `translateX(${partingX}px)`,
                    transition: prefersReducedMotion
                      ? "none"
                      : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
                    zIndex: isActive
                      ? 40
                      : 10 + (items.length - Math.abs((activeIndex ?? 0) - idx)),
                  }}
                  className="relative flex flex-col items-center shrink-0"
                >
                  {/* Spring-physics pendulum wrapper */}
                  <div
                    ref={(el) => {
                      swingRefs.current[idx] = el;
                    }}
                    style={{ transformOrigin: "top center" }}
                    className="flex flex-col items-center"
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      onBlur={() => {
                        setActiveIndex((prev) => (prev === idx ? null : prev));
                      }}
                      onClick={() => openItemDialog(item)}
                      aria-label={`Xem chi tiết ${item.name} (${item.colorName}, ${CATEGORY_LABELS[item.category]})`}
                      className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-4 focus-visible:ring-offset-white rounded-2xl cursor-pointer"
                    >
                      {/* Hanger Hook + Sculpted Obsidian Shoulder Yoke SVG */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 120 48"
                        className="w-28 h-10 -mb-1 relative z-20 drop-shadow-[0_3px_6px_rgba(17,24,39,0.22)] transition-transform duration-300 group-hover:scale-105"
                      >
                        <path
                          d="M60 3 C70 3, 73 14, 62 19 C57 22, 60 27, 60 30"
                          fill="none"
                          stroke={isActive ? "#B4914D" : "#8A6728"}
                          strokeWidth="4"
                          strokeLinecap="round"
                        />
                        <path
                          d="M60 28 L10 43 C7 44, 8 46, 12 46 L108 46 C112 46, 113 44, 110 43 Z"
                          fill="#18181B"
                          stroke={isActive ? "#8A6728" : "#3F3F46"}
                          strokeWidth="1.5"
                        />
                      </svg>

                      {/* 3D Garment Card */}
                      <div
                        style={{
                          transformOrigin: "top center",
                          transform: isActive
                            ? "rotateY(0deg) scale(1.06) translateY(2px)"
                            : "rotateY(-34deg) scale(0.96)",
                          transition: prefersReducedMotion
                            ? "none"
                            : "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                        className={`relative z-10 w-[168px] sm:w-[184px] rounded-2xl overflow-hidden border transition-all duration-300 bg-white flex flex-col ${
                          isActive
                            ? "border-[#8A6728] shadow-[0_22px_44px_rgba(24,24,27,0.16)]"
                            : "border-neutral-200/90 shadow-[0_10px_24px_rgba(24,24,27,0.08)]"
                        }`}
                      >
                        {/* Full-bleed 3:4 Portrait Garment Photo */}
                        <div className="relative aspect-[3/4] w-full bg-[#ECEAE5] overflow-hidden">
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            sizes="(max-width: 640px) 220px, 280px"
                            quality={95}
                            className="object-cover"
                          />

                          {/* Subtle 3D shading when angled */}
                          <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-black/15 to-transparent transition-opacity duration-300 ${
                              isActive ? "opacity-0" : "opacity-100"
                            }`}
                          />

                          {/* Color Swatch Pill */}
                          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full border border-neutral-200/80 shadow-xs">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-neutral-300 shrink-0"
                              style={{ backgroundColor: item.colorHex }}
                            />
                            <span className="text-[10px] font-semibold text-[#111827]">
                              {item.colorName}
                            </span>
                          </div>
                        </div>

                        {/* Light Studio Info Footer */}
                        <div className="p-3 text-left border-t border-neutral-100 bg-white">
                          <div className="text-[10px] uppercase tracking-wider text-[#8A6728] font-bold truncate">
                            {CATEGORY_LABELS[item.category]}
                          </div>
                          <div className="text-xs sm:text-[13px] font-bold text-[#111827] truncate mt-0.5">
                            {item.name}
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-[#6B7280] mt-1.5">
                            <span>Mặc {item.wearCount || 0} lần</span>
                            <span className="text-[#18181B] font-semibold">
                              Xem →
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pointer-events-none flex items-center justify-center gap-2 pt-1 text-[11px] font-medium text-[#8A6728] sm:hidden" aria-hidden="true">
          <span className="h-px w-8 bg-[#B69454]/40" />
          Vuốt để xem thêm
          <span className="h-px w-8 bg-[#B69454]/40" />
        </div>

        {/* Soft Studio Floor Shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto w-3/4 h-3 rounded-full bg-neutral-900/10 blur-md -mt-6"
        />
      </div>

      {/* Native Modal <dialog> with Top-Layer, Esc, and Light-Dismiss */}
      <dialog
        ref={dialogRef}
        {...({ closedby: "any" } as any)}
        aria-labelledby={modalTitleId}
        className="wardrobe-detail-dialog m-auto w-[min(92vw,780px)] max-h-[90vh] overflow-y-auto rounded-[28px] bg-white text-[#111827] border border-neutral-200 p-0 shadow-[0_28px_80px_rgba(17,24,39,0.22)]"
      >
        {selectedItem && (
          <div className="relative">
            {/* Close Button */}
            <button
              type="button"
              onClick={closeItemDialog}
              aria-label="Đóng hộp thoại chi tiết trang phục"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#F4F4F6] hover:bg-[#E4E4E7] border border-neutral-200 flex items-center justify-center text-[#111827] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Left: Crisp Studio Garment Preview */}
              <div className="relative bg-[#F4F4F6] p-6 sm:p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-neutral-200">
                <div className="relative w-full max-w-[270px] aspect-[3/4] rounded-2xl overflow-hidden border border-neutral-200/80 shadow-md bg-[#ECEAE5]">
                  <Image
                    src={selectedItem.imageUrl}
                    alt={selectedItem.name}
                    fill
                    sizes="400px"
                    quality={95}
                    className="object-cover"
                  />
                </div>

                {/* Step Prev/Next controls inside dialog */}
                {items.length > 1 && (
                  <div className="mt-5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => stepModalItem(-1)}
                      aria-label="Trang phục trước"
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white hover:bg-neutral-50 border border-neutral-200 text-xs font-medium text-[#111827] transition-colors cursor-pointer shadow-xs"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Trước
                    </button>
                    <span className="text-xs font-medium text-[#6B7280]">
                      {selectedModalIndex + 1} / {items.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepModalItem(1)}
                      aria-label="Trang phục tiếp theo"
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white hover:bg-neutral-50 border border-neutral-200 text-xs font-medium text-[#111827] transition-colors cursor-pointer shadow-xs"
                    >
                      Sau <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Right: Garment Details & Actions */}
              <div className="p-6 sm:p-8 flex flex-col justify-between space-y-5 bg-white">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 pr-8">
                    <Badge variant="default" className="text-[11px] uppercase tracking-wider">
                      {CATEGORY_LABELS[selectedItem.category]}
                    </Badge>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4F4F6] border border-neutral-200 text-xs font-medium text-[#111827]">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-neutral-300"
                        style={{ backgroundColor: selectedItem.colorHex }}
                      />
                      {selectedItem.colorName}
                    </span>
                  </div>

                  <h1
                    id={modalTitleId}
                    className="font-heading text-2xl font-bold text-[#111827] leading-snug"
                  >
                    {selectedItem.name}
                  </h1>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="rounded-2xl bg-[#F4F4F6] border border-neutral-200/70 p-3">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#6B7280]">
                        <Layers className="w-3.5 h-3.5 text-[#8A6728]" />
                        <span>Phong cách</span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-[#111827] mt-1">
                        {selectedItem.stylePersona || "Smart Studio"}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#F4F4F6] border border-neutral-200/70 p-3">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#6B7280]">
                        <Tag className="w-3.5 h-3.5 text-[#8A6728]" />
                        <span>Mùa phù hợp</span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-[#111827] mt-1">
                        {selectedItem.season || "Quanh Năm"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#FAF6EE] border border-[#8A6728]/25 p-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-[#6B7280]">Tần suất sử dụng</p>
                      <p className="text-base font-bold text-[#8A6728]">
                        Đã mặc {selectedItem.wearCount || 0} lần
                      </p>
                    </div>
                    {onIncrementWear && (
                      <button
                        type="button"
                        onClick={() => onIncrementWear(selectedItem.id)}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#18181B] hover:bg-[#27272A] text-white font-semibold text-xs transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Mặc Hôm Nay
                      </button>
                    )}
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                  <Button asChild variant="default" size="sm" className="flex-1">
                    <Link href="/stylist" onClick={closeItemDialog}>
                      <Sparkles className="w-4 h-4 mr-1.5" /> Phối Đồ Với AI Stylist
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={closeItemDialog}
                  >
                    Đóng
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

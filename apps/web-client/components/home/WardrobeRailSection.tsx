"use client";

import React from "react";
import { useWardrobeStore } from "@/lib/store/useWardrobeStore";
import { InteractiveWardrobeRail } from "@/components/wardrobe/InteractiveWardrobeRail";

export function WardrobeRailSection() {
  const { items, incrementWearCount } = useWardrobeStore();

  return (
    <section className="py-20 bg-[#FAFAFA] border-t border-neutral-200/70">
      <div className="container mx-auto px-6 max-w-6xl">
        <InteractiveWardrobeRail
          items={items}
          onIncrementWear={incrementWearCount}
          title="Trải Nghiệm Tủ Đồ Treo 3D"
          subtitle="Di chuột qua thanh treo để xoay từng món đồ hướng về phía bạn, lắc nhẹ theo quán tính và nhấn để xem chi tiết"
          showWardrobeLink
        />
      </div>
    </section>
  );
}

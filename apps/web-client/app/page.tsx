import { HeroSection } from "@/components/home/HeroSection";
import { FeaturesSection } from "@/components/home/FeaturesSection";
import { WardrobeRailSection } from "@/components/home/WardrobeRailSection";
import { AiStylistLab } from "@/components/home/AiStylistLab";

/**
 * WEARSY Home Page - Clean, High-Impact Architecture
 * 1. HeroSection (Câu chuyện thực tế + Giá trị đo lường được)
 * 2. FeaturesSection (3 tính năng đột phá giải quyết bài toán cốt lõi)
 * 3. WardrobeRailSection (Thanh treo tủ đồ tương tác 3D trực quan)
 * 4. AiStylistLab (Trải nghiệm tính năng lõi trực tiếp trên web)
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <WardrobeRailSection />
      <AiStylistLab />
    </>
  );
}

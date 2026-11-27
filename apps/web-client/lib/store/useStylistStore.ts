import { create } from "zustand";
import { AiStylistContext, AiStylistResponse, apiClient } from "../api-client";

interface StylistState {
  context: AiStylistContext;
  currentOutfit: AiStylistResponse;
  isGenerating: boolean;
  isBackendConnected: boolean;
  history: AiStylistResponse[];
  setContext: (partial: Partial<AiStylistContext>) => void;
  generateOutfit: () => Promise<void>;
  setBackendStatus: (status: boolean) => void;
}

const PRESET_OUTFITS: Record<string, AiStylistResponse> = {
  work: {
    title: "Smart Casual Blazer & Chino",
    matchScore: "98%",
    colorHarmony: "60% Xanh Navy | 30% Be Ấm | 10% Vàng Đồng Hoàng Gia",
    reason:
      "Tỷ lệ chuẩn 60-30-10 tôn vinh sắc thái da và đem lại vẻ ngoài thanh lịch, chuyên nghiệp chốn công sở nhưng vẫn thoải mái năng động.",
    imageUrl: "/assets/images/real_vietnamese_smart_casual.jpg",
    items: ["Blazer Navy May Đo", "Áo Thun Trắng Cao Cấp", "Quần Chino Be", "Sneaker Da Ý"],
  },
  date: {
    title: "Chic Minimalist Monochrome",
    matchScore: "96%",
    colorHarmony: "60% Be Sữa | 30% Đen Obsidian | 10% Gold Hardware",
    reason:
      "Phong cách tối giản mang hơi thở Paris Runway. Tỷ lệ cơ thể thanh thoát, tôn dáng người Việt, cực kỳ thu hút cho buổi tối lãng mạn.",
    imageUrl: "/assets/images/real_hero_vietnamese_chic.jpg",
    items: ["Blazer Linen Be Sữa", "Áo Minimalist Trắng", "Quần Suông Đen Cạp Cao"],
  },
  street: {
    title: "Urban Layering & Overshirt",
    matchScore: "95%",
    colorHarmony: "60% Xám Khói | 30% Đen Obsidian | 10% Xanh Sapphire",
    reason:
      "Kỹ thuật Layering 3 lớp giữ nhiệt tối ưu trong gió nhẹ mùa thu đông, phối cùng sneaker tối giản tạo năng lượng trẻ trung khi dạo phố.",
    imageUrl: "/assets/images/mannequin_arch.jpg",
    items: ["Overshirt Xám", "Áo Thun Heavyweight Đen", "Quần Jeans Ống Suông"],
  },
  party: {
    title: "Royal Luxury Studio Evening",
    matchScore: "99%",
    colorHarmony: "60% Đen Midnight | 30% Nâu Hoàng Gia | 10% Gold Hardware",
    reason:
      "Đỉnh cao phong cách sang trọng độc quyền VIP Studio. Form dáng sắc nét, chi tiết phụ kiện ánh kim chuẩn phong thái quý phái.",
    imageUrl: "/assets/images/outfit_detail_mannequin.jpg",
    items: ["Vest Đen Midnight May Đo", "Khuy Áo Vàng Đồng", "Giày Loafer Da Bóng"],
  },
};

export const useStylistStore = create<StylistState>((set, get) => ({
  context: {
    occasion: "work",
    weather: "mild",
    undertone: "warm",
    gender: "unisex",
  },
  currentOutfit: PRESET_OUTFITS.work,
  isGenerating: false,
  isBackendConnected: false,
  history: [],
  setContext: (partial) =>
    set((state) => ({ context: { ...state.context, ...partial } })),
  setBackendStatus: (status) => set({ isBackendConnected: status }),
  generateOutfit: async () => {
    set({ isGenerating: true });
    const { context } = get();

    // Call live backend
    const res = await apiClient.requestAiRecommendation(context);

    if (res.success && res.data) {
      const live = res.data;
      const newOutfit: AiStylistResponse = {
        title: live.title || live.name || PRESET_OUTFITS[context.occasion].title,
        matchScore: live.match_score ? `${live.match_score}%` : "98%",
        colorHarmony: live.color_harmony || PRESET_OUTFITS[context.occasion].colorHarmony,
        reason: live.ai_explanation || PRESET_OUTFITS[context.occasion].reason,
        imageUrl: live.image_url || PRESET_OUTFITS[context.occasion].imageUrl,
        items: live.items || PRESET_OUTFITS[context.occasion].items,
      };
      set((state) => ({
        currentOutfit: newOutfit,
        history: [newOutfit, ...state.history],
        isGenerating: false,
        isBackendConnected: true,
      }));
    } else {
      // Fallback to preset
      const preset = PRESET_OUTFITS[context.occasion] || PRESET_OUTFITS.work;
      setTimeout(() => {
        set((state) => ({
          currentOutfit: preset,
          history: [preset, ...state.history],
          isGenerating: false,
        }));
      }, 700);
    }
  },
}));


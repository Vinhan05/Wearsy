import { create } from "zustand";
import { WardrobeItem } from "../api-client";

interface WardrobeState {
  items: WardrobeItem[];
  selectedCategory: string;
  searchQuery: string;
  selectedItem: WardrobeItem | null;
  isLoading: boolean;
  setCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  setSelectedItem: (item: WardrobeItem | null) => void;
  addItem: (item: WardrobeItem) => void;
  removeItem: (id: string) => void;
  incrementWearCount: (id: string) => void;
}

export const useWardrobeStore = create<WardrobeState>((set) => ({
  items: [
    {
      id: "w-01",
      name: "Blazer Dạ Cao Cấp Studio",
      category: "outerwear",
      colorName: "Be Sữa",
      colorHex: "#E8E1D7",
      imageUrl: "/assets/images/wardrobe/blazer_beige.jpg",
      stylePersona: "Old Money & Minimalist",
      season: "Thu - Đông",
      wearCount: 14,
    },
    {
      id: "w-02",
      name: "Sơ Mi Poplin Trắng Cắt May",
      category: "top",
      colorName: "Trắng Canvas",
      colorHex: "#FFFFFF",
      imageUrl: "/assets/images/wardrobe/shirt_poplin_white.jpg",
      stylePersona: "Smart Casual",
      season: "Quanh Năm",
      wearCount: 28,
    },
    {
      id: "w-03",
      name: "Áo Khoác Overshirt Kaki",
      category: "outerwear",
      colorName: "Nâu Kaki",
      colorHex: "#A68B6B",
      imageUrl: "/assets/images/wardrobe/overshirt_khaki.jpg",
      stylePersona: "Urban Workwear",
      season: "Thu - Đông",
      wearCount: 19,
    },
    {
      id: "w-04",
      name: "Áo Thun Supima Tối Giản",
      category: "top",
      colorName: "Xám Đá",
      colorHex: "#3F3F46",
      imageUrl: "/assets/images/wardrobe/tshirt_charcoal.jpg",
      stylePersona: "Clean Minimal",
      season: "Hè - Thu",
      wearCount: 31,
    },
    {
      id: "w-05",
      name: "Quần Jeans Selvedge Obsidian",
      category: "bottom",
      colorName: "Đen Obsidian",
      colorHex: "#18181B",
      imageUrl: "/assets/images/wardrobe/jeans_obsidian.jpg",
      stylePersona: "Modern Tailoring",
      season: "Quanh Năm",
      wearCount: 22,
    },
    {
      id: "w-06",
      name: "Quần Chino Slim-Fit Be Cát",
      category: "bottom",
      colorName: "Be Cát",
      colorHex: "#D6C7B2",
      imageUrl: "/assets/images/wardrobe/chino_sand.jpg",
      stylePersona: "Smart Office",
      season: "Quanh Năm",
      wearCount: 17,
    },
    {
      id: "w-07",
      name: "Chân Váy Xếp Ly Thanh Lịch",
      category: "bottom",
      colorName: "Đen Than",
      colorHex: "#202024",
      imageUrl: "/assets/images/wardrobe/skirt_pleated.jpg",
      stylePersona: "Modern Chic",
      season: "Xuân - Hè",
      wearCount: 11,
    },
    {
      id: "w-08",
      name: "Sneaker Tối Giản Da Ý",
      category: "shoes",
      colorName: "Trắng Ngà",
      colorHex: "#F7F5F0",
      imageUrl: "/assets/images/wardrobe/sneaker_ivory.jpg",
      stylePersona: "Clean Fit",
      season: "Quanh Năm",
      wearCount: 35,
    },
    {
      id: "w-09",
      name: "Túi Tote Da Studio",
      category: "accessory",
      colorName: "Nâu Da Bò",
      colorHex: "#6E4E37",
      imageUrl: "/assets/images/wardrobe/tote_leather.jpg",
      stylePersona: "Quiet Luxury",
      season: "Quanh Năm",
      wearCount: 24,
    },
  ],
  selectedCategory: "all",
  searchQuery: "",
  selectedItem: null,
  isLoading: false,
  setCategory: (category) => set({ selectedCategory: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedItem: (item) => set({ selectedItem: item }),
  addItem: (item) => set((state) => ({ items: [item, ...state.items] })),
  removeItem: (id) =>
    set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
  incrementWearCount: (id) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id
          ? { ...item, wearCount: (item.wearCount || 0) + 1 }
          : item
      ),
      selectedItem:
        state.selectedItem?.id === id
          ? {
              ...state.selectedItem,
              wearCount: (state.selectedItem.wearCount || 0) + 1,
            }
          : state.selectedItem,
    })),
}));

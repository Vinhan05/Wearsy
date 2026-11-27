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
}

export const useWardrobeStore = create<WardrobeState>((set) => ({
  items: [
    {
      id: "w-01",
      name: "Blazer Dạ Cao Cấp Studio",
      category: "outerwear",
      colorName: "Be Sữa",
      colorHex: "#E8E1D7",
      imageUrl: "/assets/images/outfit_smart_casual.jpg",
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
      imageUrl: "/assets/images/wardrobe_shirt.png",
      stylePersona: "Smart Casual",
      season: "Quanh Năm",
      wearCount: 28,
    },
    {
      id: "w-03",
      name: "Quần Chino Slim-Fit Hoàng Gia",
      category: "bottom",
      colorName: "Đen Obsidian",
      colorHex: "#18181B",
      imageUrl: "/assets/images/wardrobe_jeans.png",
      stylePersona: "Modern Tailoring",
      season: "Quanh Năm",
      wearCount: 22,
    },
    {
      id: "w-04",
      name: "Sneaker Tối Giản Da Ý",
      category: "shoes",
      colorName: "Trắng Ngà",
      colorHex: "#F7F5F0",
      imageUrl: "/assets/images/wardrobe_sneaker.png",
      stylePersona: "Clean Fit",
      season: "Quanh Năm",
      wearCount: 35,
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
}));


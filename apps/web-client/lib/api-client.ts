/**
 * ==============================================================================
 * WEARSY Omnichannel - Next.js Type-Safe API Client
 * Kết nối trực tiếp tới Render Cloud Backend (https://wearsy-wd0c.onrender.com/v1)
 * ==============================================================================
 */

export const RENDER_CLOUD_URL = "https://wearsy-wd0c.onrender.com/v1";

export interface BackendHealthResponse {
  status: string;
  service: string;
  version: string;
  timestamp: string;
  uptime: number;
  environment: string;
}

export interface WardrobeItem {
  id: string;
  name: string;
  category: "top" | "bottom" | "outerwear" | "shoes" | "accessory";
  colorName: string;
  colorHex: string;
  imageUrl: string;
  stylePersona?: string;
  season?: string;
  wearCount?: number;
}

export interface AiStylistContext {
  occasion: "work" | "date" | "street" | "party";
  weather: "mild" | "warm" | "cold";
  undertone: "warm" | "cool" | "neutral";
  gender?: "male" | "female" | "unisex";
}

export interface AiStylistResponse {
  title: string;
  matchScore: string;
  colorHarmony: string;
  reason: string;
  imageUrl: string;
  items: string[];
}

export class WearsyApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl =
      typeof window !== "undefined"
        ? localStorage.getItem("wearsy_api_url") || RENDER_CLOUD_URL
        : process.env.NEXT_PUBLIC_BACKEND_URL || RENDER_CLOUD_URL;
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  setBaseUrl(url: string): void {
    this.baseUrl = url.replace(/\/+$/, "");
    if (typeof window !== "undefined") {
      localStorage.setItem("wearsy_api_url", this.baseUrl);
    }
  }

  /**
   * Ping kiểm tra sức khỏe hệ thống Backend trên Render
   */
  async checkHealth(): Promise<{ online: boolean; data?: BackendHealthResponse; error?: string }> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 9000);

      const res = await fetch(`${this.baseUrl}/health`, {
        method: "GET",
        signal: controller.signal,
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        return { online: true, data };
      }
      return { online: false, error: `HTTP ${res.status}` };
    } catch (err: any) {
      return { online: false, error: err.message || "Offline" };
    }
  }

  /**
   * Gọi AI Stylist tư vấn trang phục theo ngữ cảnh
   */
  async requestAiRecommendation(
    context: AiStylistContext
  ): Promise<{ success: boolean; data?: any; live: boolean }> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const body = {
        occasion: context.occasion,
        temperature: context.weather === "cold" ? 18 : context.weather === "warm" ? 32 : 24,
        weather_condition: context.weather,
        notes: `Skin undertone: ${context.undertone}, Gender preference: ${context.gender || "all"}`,
      };

      const res = await fetch(`${this.baseUrl}/outfits/ai-recommend`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "x-user-id": "00000000-0000-0000-0000-000000000001",
        },
        body: JSON.stringify(body),
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const json = await res.json();
        return { success: true, live: true, data: json };
      }
      return { success: false, live: false };
    } catch {
      return { success: false, live: false };
    }
  }

  /**
   * Lấy danh sách sản phẩm mẫu TMĐT để kiểm tra mua sắm
   */
  async getSampleProducts(): Promise<any[]> {
    try {
      const res = await fetch(`${this.baseUrl}/shopping/sample-products`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        return json.data || [];
      }
      return [];
    } catch {
      return [];
    }
  }
}

export const apiClient = new WearsyApiClient();


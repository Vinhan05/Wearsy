/**
 * ==============================================================================
 * WEARSY - Unified Frontend API Client (Web & Backend Sync)
 * Kết nối trực tiếp giữa Web Frontend và Backend API Server trên Render Cloud
 * Đồng bộ chuẩn 100% với Mobile App (apps/mobile-client/lib/core/constants/api_constants.dart)
 * Hỗ trợ fallback mượt mà sang chế độ Offline Preset nếu Render đang ngủ (Cold start)
 * ==============================================================================
 */

(function (window) {
  'use strict';

  const STORAGE_KEY = 'wearsy_backend_url';
  // Backend chính thức của dự án WEARSY được host trên Render Cloud
  const RENDER_CLOUD_API = 'https://wearsy-wd0c.onrender.com/v1';
  const LOCAL_DEV_API = 'http://localhost:3000/v1';

  const WearsyApi = {
    RENDER_CLOUD_API: RENDER_CLOUD_API,
    LOCAL_DEV_API: LOCAL_DEV_API,

    /**
     * Lấy URL gốc của Backend API (mặc định Render Cloud hoặc từ LocalStorage)
     */
    getBaseUrl: function () {
      return localStorage.getItem(STORAGE_KEY) || RENDER_CLOUD_API;
    },

    /**
     * Kiểm tra xem đang trỏ tới Render Cloud hay Localhost
     */
    isCloudBackend: function () {
      return this.getBaseUrl().includes('onrender.com');
    },

    /**
     * Thiết lập URL backend mới (Render Cloud hoặc Localhost)
     */
    setBaseUrl: function (url) {
      if (!url || url === RENDER_CLOUD_API) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, url.replace(/\/+$/, ''));
      }
    },

    /**
     * Khôi phục về mặc định Render Cloud
     */
    resetToRenderCloud: function () {
      localStorage.removeItem(STORAGE_KEY);
      return RENDER_CLOUD_API;
    },

    /**
     * Kiểm tra trạng thái kết nối Backend (/v1/health)
     * Free tier của Render có thể mất vài giây để wake-up (spin up) khi đang ngủ
     * @returns {Promise<{ online: boolean, data?: any, error?: string }>}
     */
    checkHealth: async function () {
      const baseUrl = this.getBaseUrl();
      try {
        const controller = new AbortController();
        // Cho phép 10 giây phòng trường hợp Render đang cold-start
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const res = await fetch(`${baseUrl}/health`, {
          method: 'GET',
          signal: controller.signal,
          headers: { 'Accept': 'application/json' }
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const data = await res.json();
          return { online: true, data: data };
        }
        return { online: false, error: `HTTP ${res.status}` };
      } catch (err) {
        return { online: false, error: err.message || 'Offline' };
      }
    },

    /**
     * Lấy danh sách sản phẩm mẫu từ Backend (/v1/shopping/sample-products)
     */
    getSampleProducts: async function () {
      const baseUrl = this.getBaseUrl();
      try {
        const res = await fetch(`${baseUrl}/shopping/sample-products`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });
        if (res.ok) {
          const json = await res.json();
          return json.data || [];
        }
        return null;
      } catch (err) {
        console.warn('[WEARSY API] Không thể lấy sản phẩm mẫu từ Render backend:', err);
        return null;
      }
    },

    /**
     * Gửi yêu cầu tư vấn phối đồ tới Backend AI (/v1/outfits/ai-recommend)
     * @param {Object} contextParams { occasion, weather, undertone, userStyle }
     */
    requestAiStylist: async function (contextParams) {
      const baseUrl = this.getBaseUrl();
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 12000);

        const body = {
          occasion: contextParams.occasion || 'work',
          temperature: contextParams.weather === 'cold' ? 18 : (contextParams.weather === 'warm' ? 32 : 24),
          weather_condition: contextParams.weather || 'mild',
          notes: `Skin undertone: ${contextParams.undertone || 'warm'}`
        };

        const res = await fetch(`${baseUrl}/outfits/ai-recommend`, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'x-user-id': '00000000-0000-0000-0000-000000000001'
          },
          body: JSON.stringify(body)
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const json = await res.json();
          return { success: true, live: true, data: json };
        }
        return { success: false, live: false, error: `Status ${res.status}` };
      } catch (err) {
        return { success: false, live: false, error: err.message };
      }
    }
  };

  window.WearsyApi = WearsyApi;
})(window);

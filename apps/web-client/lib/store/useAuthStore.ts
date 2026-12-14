import { create } from "zustand";
import {
  AuthUser,
  LoginInput,
  RegisterInput,
  AuthApiResponse,
  LoginApiResponse,
} from "../auth/auth-schema";

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isCheckingSession: boolean;
  error: string | null;
  fieldErrors: Record<string, string>;

  // Actions
  login: (input: LoginInput) => Promise<{ success: boolean; user?: AuthUser; error?: string; requiresTwoFactor?: boolean }>;
  loginWithGoogle: (accessToken: string) => Promise<{ success: boolean; user?: AuthUser; error?: string }>;
  register: (input: RegisterInput) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isCheckingSession: true,
  error: null,
  fieldErrors: {},

  clearError: () => set({ error: null, fieldErrors: {} }),

  login: async (input: LoginInput) => {
    set({ isLoading: true, error: null, fieldErrors: {} });

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(input),
      });

      const data: LoginApiResponse = await res.json();

      if (!res.ok || !data.success) {
        if (data.success === false && data.requires_2fa) {
          set({ isLoading: false, error: null, fieldErrors: {}, isAuthenticated: false, user: null });
          return { success: false, requiresTwoFactor: true };
        }
        const errorMsg = data.success === false ? data.error : "Đăng nhập không thành công.";
        const fErrors = data.success === false && data.fieldErrors ? data.fieldErrors : {};
        set({
          isLoading: false,
          error: errorMsg,
          fieldErrors: fErrors,
          isAuthenticated: false,
          user: null,
        });
        return { success: false, error: errorMsg };
      }

      set({
        isLoading: false,
        isAuthenticated: true,
        user: data.user,
        error: null,
        fieldErrors: {},
      });

      return { success: true, user: data.user };
    } catch (err: any) {
      const errorMsg =
        err?.message === "Failed to fetch"
          ? "Không thể kết nối tới máy chủ. Vui lòng kiểm tra lại mạng."
          : "Đã xảy ra lỗi không xác định. Vui lòng thử lại.";
      set({
        isLoading: false,
        error: errorMsg,
        isAuthenticated: false,
      });
      return { success: false, error: errorMsg };
    }
  },

  register: async (input: RegisterInput) => {
    set({ isLoading: true, error: null, fieldErrors: {} });

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(input),
      });

      const data: AuthApiResponse = await res.json();

      if (!res.ok || !data.success) {
        const errorMsg = data.success === false ? data.error : "Đăng ký không thành công.";
        const fErrors = data.success === false && data.fieldErrors ? data.fieldErrors : {};
        set({
          isLoading: false,
          error: errorMsg,
          fieldErrors: fErrors,
          isAuthenticated: false,
          user: null,
        });
        return { success: false, error: errorMsg };
      }

      set({
        isLoading: false,
        isAuthenticated: true,
        user: data.user,
        error: null,
        fieldErrors: {},
      });

      return { success: true, user: data.user };
    } catch (err: any) {
      const errorMsg =
        err?.message === "Failed to fetch"
          ? "Không thể kết nối tới máy chủ. Vui lòng kiểm tra lại mạng."
          : "Đã xảy ra lỗi không xác định. Vui lòng thử lại.";
      set({
        isLoading: false,
        error: errorMsg,
        isAuthenticated: false,
      });
      return { success: false, error: errorMsg };
    }
  },

  loginWithGoogle: async (accessToken: string) => {
    set({ isLoading: true, error: null, fieldErrors: {} });

    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ accessToken }),
      });

      const data: AuthApiResponse = await res.json();

      if (!res.ok || !data.success) {
        const errorMsg =
          data.success === false
            ? data.error
            : "Đăng nhập Google không thành công.";
        set({
          isLoading: false,
          error: errorMsg,
          fieldErrors: {},
          isAuthenticated: false,
          user: null,
        });
        return { success: false, error: errorMsg };
      }

      set({
        isLoading: false,
        isAuthenticated: true,
        user: data.user,
        error: null,
        fieldErrors: {},
      });

      return { success: true, user: data.user };
    } catch (err: any) {
      const errorMsg =
        err?.message === "Failed to fetch"
          ? "Không thể kết nối tới máy chủ. Vui lòng kiểm tra lại mạng."
          : "Đã xảy ra lỗi không xác định khi đăng nhập Google.";
      set({
        isLoading: false,
        error: errorMsg,
        isAuthenticated: false,
      });
      return { success: false, error: errorMsg };
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
    } catch {
      // Bỏ qua lỗi mạng khi logout
    } finally {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        fieldErrors: {},
      });
    }
  },

  checkSession: async () => {
    set({ isCheckingSession: true });
    try {
      const res = await fetch("/api/auth/me", {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          set({
            user: data.user,
            isAuthenticated: true,
            isCheckingSession: false,
          });
          return;
        }
      }

      set({
        user: null,
        isAuthenticated: false,
        isCheckingSession: false,
      });
    } catch {
      set({
        user: null,
        isAuthenticated: false,
        isCheckingSession: false,
      });
    }
  },
}));

// Design Tokens - Hệ thống tokens thiết kế cho dự án WEARSY
// Sử dụng CSS Custom Properties để dễ dàng theme chuyển đổi

export const colors = {
  // Primary palette - Màu chủ đạo (Blue/Indigo theme)
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#2563eb', // Đã sửa để đạt WCAG AA (4.5:1+)
    600: '#1d4ed8',
    700: '#1e40af',
    800: '#1e3a8a',
    900: '#172554', // Đã sửa để đạt WCAG AA
  },

  // Secondary palette - Màu phụ trợ (Purple/Violet theme)
  secondary: {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    300: '#d8b4fe',
    400: '#c084fc',
    500: '#7c3aed', // Đã sửa để đạt WCAG AA (4.5:1+)
    600: '#6529f0',
    700: '#5b23a8',
    800: '#4d208a',
    900: '#431970', // Đã sửa để đạt WCAG AA
  },

  // Semantic colors - Màu ý nghĩa
  success: {
    DEFAULT: '#10b981',
    light: '#6ee7b7',
    dark: '#047857',
  },

  warning: {
    DEFAULT: '#f59e0b',
    light: '#fef3c7',
    dark: '#92400e',
  },

  error: {
    DEFAULT: '#ef4444',
    light: '#fee2e2',
    dark: '#7f1d1d',
  },

  info: {
    DEFAULT: '#3b82f6',
    light: '#dbeafe',
    dark: '#1e40af',
  },

  // Neutral palette - Màu trung tính
  neutral: {
    50: '#fafafa',
    100: '#f4f4f5',
    200: '#efefef',
    300: '#e1e1e6',
    400: '#cdcdcf',
    500: '#a8a8b3',
    600: '#737380',
    700: '#52525d',
    800: '#40404a',
    900: '#24242e',
    DEFAULT: '#17171b',
  },

  // Dark mode colors - Màu chế độ tối
  darkMode: {
    bg: {
      DEFAULT: '#0f172a',
      surface: '#1e293b',
      card: '#334155',
    },
    text: {
      DEFAULT: '#f8fafc',
      muted: '#94a3b8',
      subtle: '#82919e', // Đã sửa để đạt WCAG AA (4.5:1+)
    },
  },
};

export const spacing = {
  // Spacing scale - Quy mô khoảng cách (12px grid)
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  '2xl': '3rem',   // 48px
  '3xl': '4rem',   // 64px
  '4xl': '6rem',   // 96px
};

export const spacingRadius = {
  xs: '0.125rem',  // 2px
  sm: '0.25rem',   // 4px
  md: '0.375rem',  // 6px
  lg: '0.5rem',    // 8px
  xl: '0.75rem',   // 12px
  '2xl': '1rem',   // 16px
  '3xl': '1.5rem', // 24px
};

export const typography = {
  // Font family - Family chữ
  fontFamily: {
    sans: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'Fira Code, "Fira Code", "SFMono-Regular", Consolas, monospace',
  },

  // Font sizes - Kích thước chữ (16px base)
  fontSize: {
    xs: '0.75rem',   // 12px
    sm: '0.875rem', // 14px
    base: '1rem',    // 16px
    lg: '1.125rem',  // 18px
    xl: '1.25rem',   // 20px
    '2xl': '1.5rem', // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem', // 36px
  },

  // Font weights - Trọng lượng chữ
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },

  // Line heights - Khoảng cách dòng
  lineHeight: {
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },
};

export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
};

export const transitions = {
  fast: '150ms ease',
  normal: '200ms ease',
  slow: '300ms ease',
  verySlow: '400ms ease',
};

/**
 * Design Tokens System
 * 
 * Manual implementation - no AI slop
 */

/* ============================================
 * COLOR PALETTE (Design Tokens)
 * ============================================ */

export const colorTokens = {
  // Primary colors
  primary: {
    DEFAULT: '#6366f1',      // indigo-500
    foreground: '#ffffff',
    hover: '#4f46e5',         // indigo-600
    active: '#4338ca',        // indigo-700
  },

  // Secondary colors
  secondary: {
    DEFAULT: '#ec4899',      // pink-500
    foreground: '#ffffff',
    hover: '#db2777',         // pink-600
    active: '#be185d',        // pink-700
  },

  // Success colors
  success: {
    DEFAULT: '#22c55e',      // green-500
    foreground: '#ffffff',
    hover: '#16a34a',         // green-600
    active: '#15803d',        // green-700
  },

  // Warning colors
  warning: {
    DEFAULT: '#f59e0b',      // amber-500
    foreground: '#ffffff',
    hover: '#d97706',         // amber-600
    active: '#b45309',        // amber-700
  },

  // Danger colors
  danger: {
    DEFAULT: '#ef4444',      // red-500
    foreground: '#ffffff',
    hover: '#dc2626',         // red-600
    active: '#b91c1c',        // red-700
  },

  // Neutral colors (slate)
  slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617',
  },

  // Semantic colors for UI elements
  ui: {
    background: '#ffffff',
    foreground: '#0f172a',
    border: '#e2e8f0',
    input: '#f8fafc',
    ring: '#6366f1',
  },
};

/* ============================================
 * SPACING SYSTEM (Design Tokens)
 * ============================================ */

export const spacingTokens = {
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  '2xl': '3rem',   // 48px
  '3xl': '4rem',   // 64px
};

/* ============================================
 * TYPOGRAPHY (Design Tokens)
 * ============================================ */

export const typographyTokens = {
  fontFamily: {
    sans: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'Fira Code, Fira Mono, "SFMono-Regular", Consolas, monospace',
  },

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

  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  lineHeight: {
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
  },
};

/* ============================================
 * ANIMATION (Design Tokens)
 * ============================================ */

export const animationTokens = {
  duration: {
    fast: '150ms',
    normal: '200ms',
    slow: '300ms',
    slower: '400ms',
  },

  easing: {
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  },

  transition: {
    subtle: 'all 150ms ease-out',
    normal: 'all 200ms ease-out',
    smooth: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

/* ============================================
 * SHADOW (Design Tokens)
 * ============================================ */

export const shadowTokens = {
  none: 'none',
  sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -4px rgba(0, 0, 0, 0.05)',
};

/* ============================================
 * BORDER RADIUS (Design Tokens)
 * ============================================ */

export const borderRadiusTokens = {
  none: '0',
  sm: '0.125rem',   // 2px
  md: '0.375rem',   // 6px
  lg: '0.5rem',     // 8px
  xl: '0.75rem',    // 12px
  '2xl': '1rem',    // 16px
  full: '9999px',
};

/* ============================================
 * EXPORT ALL TOKENS
 * ============================================ */

export const designTokens = {
  colors: colorTokens,
  spacing: spacingTokens,
  typography: typographyTokens,
  animation: animationTokens,
  shadow: shadowTokens,
  borderRadius: borderRadiusTokens,
};

/* ============================================
 * CSS VARIABLES FOR DARK MODE
 * ============================================ */

export const darkModeVariables = {
  '--color-primary': 'var(--primary)',
  '--color-secondary': 'var(--secondary)',
  '--color-success': 'var(--success)',
  '--color-warning': 'var(--warning)',
  '--color-danger': 'var(--danger)',
  '--color-muted': 'var(--slate-500)',
  '--color-accent': 'var(--secondary)',
  '--color-border': 'var(--border)',
  '--color-input': 'var(--input)',
  '--color-ring': 'var(--ring)',
  '--color-background': 'var(--background)',
  '--color-foreground': 'var(--foreground)',
};

/* ============================================
 * TYPE EXPORTS
 * ============================================ */

export type ColorToken = typeof colorTokens;
export type SpacingToken = typeof spacingTokens;
export type TypographyToken = typeof typographyTokens;
export type AnimationToken = typeof animationTokens;
export type ShadowToken = typeof shadowTokens;
export type BorderRadiusToken = typeof borderRadiusTokens;

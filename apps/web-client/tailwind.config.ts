import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        obsidian: {
          DEFAULT: "#18181B",
          light: "#27272A",
          dark: "#09090B",
          card: "#FFFFFF",
        },
        gold: {
          DEFAULT: "#8A6728",
          hover: "#73541E",
          dark: "#6E521C",
          light: "#C5A869",
          soft: "#F7F2E8",
        },
        canvas: {
          DEFAULT: "#FFFFFF",
          muted: "#F4F4F6",
        },
        primary: {
          DEFAULT: "#18181B",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#F4F4F6",
          foreground: "#111827",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        heading: ["'Montserrat'", "'Be Vietnam Pro'", "sans-serif"],
        sans: ["'Be Vietnam Pro'", "'Montserrat'", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        laser: {
          "0%": { top: "0%", opacity: "0.2" },
          "50%": { top: "100%", opacity: "1" },
          "100%": { top: "0%", opacity: "0.2" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        laser: "laser 2.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;

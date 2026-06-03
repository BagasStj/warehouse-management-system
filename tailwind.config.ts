import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        syne: ["var(--font-syne)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      colors: {
        bg: {
          primary: "#0D0906",
          secondary: "#161009",
          card: "#1E160D",
          input: "#251C11",
        },
        gold: {
          DEFAULT: "#D4891A",
          light: "#F5A623",
          muted: "#8A5A12",
          dim: "#4A3015",
        },
        cream: {
          DEFAULT: "#F2EDE4",
          dim: "#9A8F82",
          data: "#E8C97A",
        },
        stock: {
          ok: "#4A8A5A",
          "ok-bg": "#1A3022",
          low: "#C4614A",
          "low-bg": "#3A1A12",
          mid: "#D4891A",
          "mid-bg": "#3A2510",
        },
        border: {
          DEFAULT: "#2E2018",
          accent: "#4A3020",
        },
      },
      animation: {
        "fade-in": "fadeInUp 0.4s ease forwards",
        "pulse-slow": "pulse 3s ease-in-out infinite",
        shimmer: "shimmer 1.5s infinite",
      },
      keyframes: {
        fadeInUp: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

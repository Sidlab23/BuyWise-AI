import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "Inter", "Segoe UI", "sans-serif"],
      },
      colors: {
        "neon-blue":   "#00cfff",
        "neon-purple": "#b347ff",
        "neon-green":  "#00ffaa",
        "neon-pink":   "#ff3cac",
        apple: {
          blue:       "#0071e3",
          "blue-hover": "#0077ed",
          text:       "#f5f5f7",
          muted:      "#6e6e73",
          surface:    "#1d1d1f",
          card:       "#161617",
          border:     "#2d2d2f",
        },
      },
      boxShadow: {
        "neon-sm":  "0 0 8px rgba(0,207,255,0.4), 0 0 16px rgba(0,207,255,0.15)",
        "neon-md":  "0 0 12px rgba(0,207,255,0.5), 0 0 30px rgba(0,207,255,0.2), 0 0 60px rgba(0,207,255,0.08)",
        "neon-lg":  "0 0 20px rgba(0,207,255,0.6), 0 0 50px rgba(0,207,255,0.25), 0 0 80px rgba(0,207,255,0.1)",
        "neon-purple-sm": "0 0 8px rgba(179,71,255,0.4), 0 0 20px rgba(179,71,255,0.15)",
        "neon-purple-md": "0 0 14px rgba(179,71,255,0.5), 0 0 35px rgba(179,71,255,0.2)",
        "neon-green-sm":  "0 0 8px rgba(0,255,170,0.4), 0 0 20px rgba(0,255,170,0.15)",
      },
      animation: {
        "blob-1":    "blob1 18s ease-in-out infinite",
        "blob-2":    "blob2 22s ease-in-out infinite",
        "blob-3":    "blob3 26s ease-in-out infinite",
        "fade-up":   "fadeUp 0.6s ease-out forwards",
        "neon-pulse":"neonPulse 2.5s ease-in-out infinite",
        "table-row": "tableRow 0.5s ease-out forwards",
        "spin-slow": "spin 8s linear infinite",
        "float":     "float 6s ease-in-out infinite",
      },
      keyframes: {
        blob1: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "33%":     { transform: "translate(80px,-60px) scale(1.15)" },
          "66%":     { transform: "translate(-40px,80px) scale(0.9)" },
        },
        blob2: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "33%":     { transform: "translate(-80px,60px) scale(1.1)" },
          "66%":     { transform: "translate(60px,-80px) scale(0.95)" },
        },
        blob3: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "33%":     { transform: "translate(60px,80px) scale(0.9)" },
          "66%":     { transform: "translate(-80px,-40px) scale(1.1)" },
        },
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        neonPulse: {
          "0%,100%": { opacity: "1" },
          "50%":     { opacity: "0.5" },
        },
        tableRow: {
          "0%":   { opacity: "0", transform: "translateX(-16px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%":     { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

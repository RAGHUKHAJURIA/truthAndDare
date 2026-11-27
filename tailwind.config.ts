import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      colors: {
        surface: {
          900: "#07050f",
          800: "#100b21",
          700: "#1a1333",
        },
      },
      boxShadow: {
        glow: "0 0 30px -5px rgba(168, 85, 247, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;

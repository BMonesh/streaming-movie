import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          DEFAULT: "#e50914",
          dark: "#b00710",
          light: "#f6121d",
        },
        surface: {
          DEFAULT: "#0a0a0d", // page background
          card: "#15151c", // elevated card surface
          muted: "#1f1f29", // inputs / chips
          elevated: "#232330", // hover / raised surface
        },
        gold: "#f5c518",
        // Text levels
        hi: "#f5f5f7",
        mid: "#b3b3bd",
        lo: "#7a7a85",
      },
      boxShadow: {
        poster: "0 20px 50px -12px rgba(0,0,0,0.8)",
        player: "0 25px 60px -15px rgba(0,0,0,0.9)",
      },
      aspectRatio: {
        poster: "2 / 3",
      },
    },
  },
  plugins: [],
};

export default config;

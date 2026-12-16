import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          // Forest Green
          green: "#3F5B46",
          "green-light": "#4e7057",
          "green-dark": "#2e4433",
          // Clay Beige
          gold: "#C7A27C",
          "gold-light": "#d4b593",
          "gold-dark": "#a8845a",
          // Terracotta
          orange: "#A56A43",
          "orange-light": "#ba7d55",
          "orange-dark": "#8a5532",
          // Olive Gray
          olive: "#7B8471",
          "olive-light": "#939c88",
          "olive-dark": "#626b59",
          // Espresso
          espresso: "#3A2F2A",
        },
        bg: {
          primary: "#F5EFE6",
          secondary: "#EDE7DC",
        },
        text: {
          primary: "#3A2F2A",
          secondary: "#6B6358",
          muted: "#9E9489",
        },
      },
      fontFamily: {
        heading: ["var(--font-playfair)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
      },
      transitionTimingFunction: {
        'place': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        'lift': 'cubic-bezier(0.55, 0, 1, 0.45)',
      },
      animation: {
        "slide-in-right": "slideInRight 0.3s ease-out",
        "slide-in-left": "slideInLeft 0.3s ease-out",
        "fade-in": "fadeIn 0.3s ease-out",
        "fade-in-up": "fadeInUp 0.4s ease-out",
        "marquee": "marquee 40s linear infinite",
      },
      keyframes: {
        slideInRight: {
          from: { transform: "translateX(100%)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        slideInLeft: {
          from: { transform: "translateX(-100%)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        fadeInUp: {
          from: { transform: "translateY(20px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#07070A", surface: "#101015", raised: "#17171E" },
        gold: { DEFAULT: "#E8B84B", soft: "#F3D88F" },
        crimson: { DEFAULT: "#D7263D", deep: "#A81C2E" },
      },
      fontFamily: {
        display: ['"Vazirmatn"', "sans-serif"],
        serif: ['"Vazirmatn"', "sans-serif"],
        sans: ['"Vazirmatn"', "Inter", "sans-serif"],
      },
      keyframes: {
        rise: {
          from: { opacity: 0, transform: "translateY(14px)" },
          to: { opacity: 1, transform: "none" },
        },
      },
      animation: { rise: "rise .8s cubic-bezier(.2,.7,.2,1) both" },
    },
  },
  plugins: [],
};

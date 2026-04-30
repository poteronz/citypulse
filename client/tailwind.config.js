export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: { 50: "#faf5ff", 100: "#f3e8ff", 200: "#e9d5ff", 300: "#d8b4fe", 400: "#c084fc", 500: "#a855f7", 600: "#9333ea", 700: "#7e22ce", 800: "#6b21a8", 900: "#581c87" },
        accent: { 400: "#fb923c", 500: "#f97316", 600: "#ea580c" },
        surface: { 50: "#fafafa", 100: "#f5f5f4", 200: "#e7e5e4" },
      },
      fontFamily: { sans: ["DM Sans", "system-ui", "sans-serif"], display: ["Outfit", "system-ui", "sans-serif"] },
      borderRadius: { "2xl": "16px", "3xl": "20px", "4xl": "28px" },
    },
  },
  plugins: [],
};

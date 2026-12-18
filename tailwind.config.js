/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#F04A36", 600: "#D63A27", 700: "#B02E1F", 900: "#8A251A" },
        ink: { DEFAULT: "#111317", 800: "#1A1D23", 700: "#23272F", 600: "#2E333C" },
        paper: { DEFAULT: "#F2F3F5" },
      },
      fontFamily: {
        display: ['"Rubik"', "system-ui", "sans-serif"],
        sans: ['"Poppins"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

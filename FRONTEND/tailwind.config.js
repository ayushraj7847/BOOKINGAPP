/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: "#142B2B",
        evergreen: "#2F6B5F",
        "evergreen-dark": "#235249",
        sage: "#EAF2EE",
        "sage-border": "#D4E4DC",
        cream: "#F7F5F0",
        "cream-dark": "#EDEAE2",
        gold: "#D6A85F",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 12px rgba(20, 43, 43, 0.05)",
        card: "0 4px 20px rgba(20, 43, 43, 0.06)",
        float: "0 12px 32px rgba(20, 43, 43, 0.10)",
      },
      borderRadius: {
        card: "16px",
        pill: "9999px",
      },
    },
  },
  plugins: [],
};

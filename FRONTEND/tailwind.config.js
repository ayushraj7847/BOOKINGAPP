/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: "#29332B",
        evergreen: "#66735B",
        "evergreen-dark": "#4D5945",
        sage: "#E9E9DF",
        "sage-border": "#D8D9CC",
        cream: "#F7F4EC",
        "cream-dark": "#EDE8DC",
        gold: "#B99A68",
      },
      fontFamily: {
        sans: ["DM Sans", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 18px rgba(41, 51, 43, 0.06)",
        card: "0 12px 32px rgba(41, 51, 43, 0.10)",
        float: "0 18px 48px rgba(41, 51, 43, 0.14)",
      },
      borderRadius: {
        card: "16px",
        pill: "9999px",
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F4F2ED",
        stone: "#EAE6DF",
        ink: "#1F1E1C",
        graphite: "#5C5852",
        line: "#C9C4BA",
        rust: "#A63D2F",
        rustDark: "#852E22",
      },
      fontFamily: {
        sans: ["IBM Plex Sans", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      borderRadius: {
        none: "0px",
        DEFAULT: "0px",
        sm: "0px",
        md: "0px",
        lg: "0px",
        xl: "0px",
        full: "0px",
      },
      boxShadow: {
        none: "none",
        DEFAULT: "none",
      },
    },
  },
  plugins: [],
};
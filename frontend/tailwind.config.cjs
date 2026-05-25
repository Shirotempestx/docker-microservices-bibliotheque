/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        paper: "var(--paper)",
        accent: "var(--accent)",
        accent2: "var(--accent-2)",
        surface: "var(--surface)",
        muted: "var(--muted)"
      },
      fontFamily: {
        sans: ["Space Grotesk", "ui-sans-serif", "system-ui"],
        serif: ["Fraunces", "ui-serif", "serif"]
      }
    }
  },
  plugins: []
};

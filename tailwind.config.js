/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ገጽ (surface) — 4 ደረጃዎች ብቻ
        canvas: "#060a14",
        raised: "#0d1424",
        overlay: "#111a2e",
        inset: "#0a1120",
        // ዘዬ (accent) — ዋና indigo፤ ረዳቶች ከታች
        accent: { DEFAULT: "#6366f1", hover: "#818cf8", soft: "rgba(99,102,241,0.15)" },
        success: { DEFAULT: "#34d399", soft: "rgba(52,211,153,0.15)" },
        warning: { DEFAULT: "#fbbf24", soft: "rgba(251,191,36,0.15)" },
        danger: { DEFAULT: "#fb7185", soft: "rgba(251,113,133,0.15)" },
      },
      borderRadius: { xl2: "1rem", xl3: "1.5rem" },
      fontFamily: {
        sans: ["Inter", "\"Noto Sans Ethiopic\"", "Nyala", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
}

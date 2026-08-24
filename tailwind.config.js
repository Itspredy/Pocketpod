/** @type {import('tailwindcss').Config} */
// Token values are specified in ../design.md §2, §3, §5.
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        purple: {
          50: "#F6F0FF",
          200: "#E3CCFF",
          400: "#C77DFF",
          500: "#A855F7",
          600: "#9333EA",
        },
        bg: {
          base: "#EAEAEA",
          card: "#F2F2F2",
          field: "#FFFFFF",
          paywall: "#FAF8FF",
        },
        ink: {
          900: "#000000",
          700: "#2B2B2B",
          500: "#5A5A5A",
          400: "#8E8E93",
          disabled: "#8A8A8A",
        },
        hairline: "#D1D1D6",
        screen: {
          row: "#FFFFFF",
          rowAlt: "#F7F7F8",
          divider: "#E5E5EA",
          settingsRow: "#1C1C1E",
        },
      },
      borderRadius: {
        cta: "28px",
        pod: "26px",
        display: "8px",
        card: "12px",
        pill: "16px",
      },
      spacing: {
        gutter: "24px",
        cta: "56px",
      },
      fontSize: {
        title: ["34px", { lineHeight: "40px" }],
        subtitle: ["17px", { lineHeight: "22px" }],
        headline: ["30px", { lineHeight: "36px" }],
      },
    },
  },
  plugins: [],
};

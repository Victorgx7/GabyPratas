/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,jsx,mdx}",
    "./src/components/**/*.{js,jsx,mdx}",
    "./src/app/**/*.{js,jsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        onyx: "#0A0A0A",
        graphite: "#141414",
        hairline: "#2A2A2A",
        silver: {
          DEFAULT: "#C0C0C0",
          light: "#E5E5E5",
        },
        champagne: "#D4AF37",
        ink: {
          primary: "#F2F2F2",
          secondary: "#9E9E9E",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-montserrat)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        editorial: "0.22em",
        luxury: "0.14em",
      },
      transitionTimingFunction: {
        luxury: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

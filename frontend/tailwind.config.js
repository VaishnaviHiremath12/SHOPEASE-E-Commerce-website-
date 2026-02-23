/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pastel: {
          lavender: "#E6E6FA",
          pink: "#FFF0F5",
          blue: "#E0F7FA",
          mint: "#F0FFF0",
          grey: "#F5F5F5",
          white: "#FAFAFA",
          sage: "#E8F5E9",
          rose: "#FCE4EC",
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
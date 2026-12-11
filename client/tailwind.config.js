/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        coral: {
          500: "#ff573d",
          600: "#f44d33",
        },
        beige: {
          50: "#fbf9f5",
          100: "#f7f4ed",
          200: "#ede7da",
        },
      },
    },
  },
  plugins: [],
};
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        gray: {
          200: "#C4C4CC",
          900: "#121214",
        },
        yellowSman: "#FAFF00",
        black:{
          1:'#0d0d0d'
        },
        black2: '#262626',
      },
    },
  },
  plugins: [],
};

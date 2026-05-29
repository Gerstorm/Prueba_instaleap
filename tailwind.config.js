/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./projects/demo-app/src/**/*.{html,ts}",
    "./projects/ui-lib/src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        portal: "#42ff9e",
        space: "#0b1020",
        toxic: "#7fff00",
        danger: "#ff4d6d",
      },
    },
  },
  plugins: [],
};
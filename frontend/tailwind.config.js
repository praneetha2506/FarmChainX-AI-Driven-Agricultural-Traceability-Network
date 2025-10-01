/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        sway: {
          '0%': { transform: 'rotate(-6deg)' },
          '50%': { transform: 'rotate(6deg)' },
          '100%': { transform: 'rotate(-6deg)' },
        },
      },
      animation: {
        sway: 'sway 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
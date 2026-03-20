/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FF3E6C',
          50: '#FFF0F4',
          100: '#FFD6E0',
          500: '#FF3E6C',
          600: '#E8003A',
          700: '#C2002F',
        },
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#010211',
          dark: '#010211',
          light: '#1a1a2e',
        },
        accent: {
          DEFAULT: '#6FFBBE',
          light: '#6FFBBE33',
          muted: '#6FFBBE88',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
  safelist: [
    'bg-[#010211]',
    'bg-[#6FFBBE]',
    'text-[#010211]',
    'text-[#6FFBBE]',
    'border-[#010211]',
    'border-[#6FFBBE]',
  ],
};

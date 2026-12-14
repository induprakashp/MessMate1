/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#237A57',
          dark: '#18563D',
          light: '#E5F4EB',
        },
        accent: {
          DEFAULT: '#F59E42',
          light: '#FEF3C7',
        },
        surface: '#F7F9F7',
        ink: '#252B27',
        muted: '#737B75',
        danger: '#DC2626',
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(24, 86, 61, 0.06)',
        card: '0 4px 20px rgba(37, 43, 39, 0.05)',
      },
    },
  },
  plugins: [],
};

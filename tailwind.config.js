/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#E6EAF0',
          100: '#BFC9D6',
          200: '#99A8BD',
          300: '#7387A4',
          400: '#4D668B',
          500: '#264572',
          600: '#002B5B', // NEXUS Base Primary Navy
          700: '#00244D',
          800: '#001C3E',
          900: '#001530',
          DEFAULT: '#002B5B',
        },
        secondary: {
          50: '#ECF3F6',
          100: '#C8DCE5',
          200: '#A4C4D3',
          300: '#80ACC1',
          400: '#5C95AF',
          500: '#427D9D', // NEXUS Steel Blue
          600: '#386A85',
          DEFAULT: '#427D9D',
        },
        tertiary: {
          50: '#F4F8FA',
          100: '#E2EBEF',
          200: '#D0DEE3',
          300: '#BED1D8',
          400: '#ACC4CC',
          500: '#9BBEC8', // NEXUS Mist Blue
          DEFAULT: '#9BBEC8',
        },
        nexus: {
          canvas: '#F4F7FA',
          surface: '#FFFFFF',
          sunken: '#EDF1F6',
          border: 'rgba(0, 43, 91, 0.14)',
          borderSubtle: 'rgba(0, 43, 91, 0.08)',
        },
        success: {
          DEFAULT: '#2F9E6D',
          bg: '#E4F4EC',
        },
        warning: {
          DEFAULT: '#C98A12',
          bg: '#FAEFD6',
        },
        danger: {
          DEFAULT: '#C63B3B',
          bg: '#FBE6E6',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'nexus-xs': '0 1px 2px rgba(0, 43, 91, 0.06)',
        'nexus-sm': '0 2px 6px rgba(0, 43, 91, 0.06), 0 1px 2px rgba(0, 43, 91, 0.04)',
        'nexus-md': '0 8px 20px rgba(0, 43, 91, 0.08), 0 2px 4px rgba(0, 43, 91, 0.04)',
        'nexus-lg': '0 16px 40px rgba(0, 43, 91, 0.12), 0 4px 8px rgba(0, 43, 91, 0.05)',
        'nexus-xl': '0 28px 60px rgba(0, 43, 91, 0.18)',
        'nexus-glow': '0 0 28px rgba(66, 125, 157, 0.45)',
      },
      borderRadius: {
        'nexus-sm': '8px',
        'nexus-md': '12px',
        'nexus-lg': '16px',
        'nexus-xl': '20px',
      },
    },
  },
  plugins: [],
}

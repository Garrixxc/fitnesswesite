/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // AthleteCult palette
        white: '#FFFFFF',
        'light-grey': '#F5F5F5',
        'light-grey-alt': '#F3F3F3',
        charcoal: '#111111',
        'warm-beige': '#F2EDE6',
        // Legacy (admin, forms)
        primary: {
          DEFAULT: '#0F766E',
          50: '#F0FDFA',
          100: '#CCFBF1',
          200: '#99F6E4',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0F766E',
          700: '#0F766E',
          800: '#115E59',
          900: '#134E4A',
          foreground: '#F9FAFB',
        },
        accent: {
          DEFAULT: '#F97316',
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
          900: '#7C2D12',
          foreground: '#FFFFFF',
        },
        background: '#FFFFFF',
        foreground: '#111111',
        muted: { DEFAULT: '#E5E5E5', foreground: '#737373' },
        border: '#E5E5E5',
        input: '#E5E5E5',
        ring: '#111111',
        card: { DEFAULT: '#FFFFFF', foreground: '#111111' },
        destructive: { DEFAULT: '#EF4444', foreground: '#FFFFFF' },
        // Sport colors (calendar dots & badges)
        'sport-run': '#0d9488',
        'sport-cycling': '#ea580c',
        'sport-swim': '#2563eb',
        'sport-triathlon': '#7c3aed',
        'sport-trek': '#16a34a',
        'sport-cricket': '#1e3a8a',
        'sport-other': '#64748b',
      },
      fontFamily: {
        sans: ['Urbanist', 'Inter', 'SF Pro Text', 'system-ui', 'sans-serif'],
        heading: ['Urbanist', 'Inter', 'SF Pro Text', 'system-ui', 'sans-serif'],
        handwriting: ['Caveat', 'cursive'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.04)',
        'card-hover': '0 10px 25px -5px rgba(0,0,0,0.08), 0 4px 10px -5px rgba(0,0,0,0.04)',
        'nav': '0 -2px 20px rgba(0,0,0,0.06)',
      },
      borderRadius: {
        '4xl': '2rem',
        pill: '9999px',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

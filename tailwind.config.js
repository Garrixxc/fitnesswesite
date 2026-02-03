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
			// New Sports-Tech Color Palette
			colors: {
				// Brand colors
				brand: {
					primary: '#0F766E',      // emerald-teal
					accent: '#F97316',       // warm orange
					background: '#020617',   // deep navy
					surface: '#0B1120',      // card surface
					'surface-alt': '#020617', // alternative surface
				},
				// Semantic colors mapped to new palette
				primary: {
					DEFAULT: '#0F766E',
					50: '#F0FDFA',
					100: '#CCFBF1',
					200: '#99F6E4',
					300: '#5EEAD4',
					400: '#2DD4BF',
					500: '#14B8A6',
					600: '#0F766E',  // Main
					700: '#0F766E',
					800: '#115E59',
					900: '#134E4A',
					foreground: '#F9FAFB'
				},
				accent: {
					DEFAULT: '#F97316',
					50: '#FFF7ED',
					100: '#FFEDD5',
					200: '#FED7AA',
					300: '#FDBA74',
					400: '#FB923C',
					500: '#F97316',  // Main
					600: '#EA580C',
					700: '#C2410C',
					800: '#9A3412',
					900: '#7C2D12',
					foreground: '#FFFFFF'
				},
				background: '#020617',
				foreground: '#F9FAFB',
				surface: {
					DEFAULT: '#0B1120',
					alt: '#020617',
				},
				// UI colors
				muted: {
					DEFAULT: '#1E293B',
					foreground: '#9CA3AF'
				},
				border: '#1E293B',
				input: '#1E293B',
				ring: '#0F766E',
				// Card colors
				card: {
					DEFAULT: '#0B1120',
					foreground: '#F9FAFB'
				},
				popover: {
					DEFAULT: '#0B1120',
					foreground: '#F9FAFB'
				},
				secondary: {
					DEFAULT: '#1E293B',
					foreground: '#F9FAFB'
				},
				destructive: {
					DEFAULT: '#EF4444',
					foreground: '#F9FAFB'
				},
				// Chart colors
				chart: {
					'1': '#0F766E',
					'2': '#F97316',
					'3': '#14B8A6',
					'4': '#FB923C',
					'5': '#2DD4BF'
				}
			},
			// Typography - Space Grotesk & Inter
			fontFamily: {
				sans: ['Inter', 'system-ui', 'sans-serif'],
				heading: ['Space Grotesk', 'system-ui', 'sans-serif'],
			},
			// Modern shadows
			boxShadow: {
				'brand': '0 12px 28px rgba(15, 118, 110, 0.25)',
				'brand-lg': '0 20px 40px rgba(15, 118, 110, 0.3)',
				'accent': '0 12px 28px rgba(249, 115, 22, 0.25)',
				'accent-lg': '0 20px 40px rgba(249, 115, 22, 0.3)',
				'card': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
				'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.3)',
				'glow': '0 0 20px rgba(15, 118, 110, 0.4)',
				'glow-accent': '0 0 20px rgba(249, 115, 22, 0.4)',
			},
			// Border radius - rounded-2xl standard
			borderRadius: {
				lg: '1rem',      // 16px
				md: '0.75rem',   // 12px
				sm: '0.5rem',    // 8px
				xl: '1.25rem',   // 20px
				'2xl': '1.5rem', // 24px - standard for cards
				'3xl': '2rem',   // 32px
			},
			// Animation utilities
			animation: {
				'fade-in': 'fadeIn 0.5s ease-in-out',
				'slide-up': 'slideUp 0.5s ease-out',
				'slide-down': 'slideDown 0.5s ease-out',
				'scale-in': 'scaleIn 0.3s ease-out',
				'shimmer': 'shimmer 2s infinite',
				'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
			},
			keyframes: {
				fadeIn: {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' },
				},
				slideUp: {
					'0%': { transform: 'translateY(20px)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' },
				},
				slideDown: {
					'0%': { transform: 'translateY(-20px)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' },
				},
				scaleIn: {
					'0%': { transform: 'scale(0.95)', opacity: '0' },
					'100%': { transform: 'scale(1)', opacity: '1' },
				},
				shimmer: {
					'0%': { backgroundPosition: '-1000px 0' },
					'100%': { backgroundPosition: '1000px 0' },
				},
			},
			// Spacing adjustments
			spacing: {
				'18': '4.5rem',
				'88': '22rem',
				'100': '25rem',
				'112': '28rem',
				'128': '32rem',
			},
		},
	},
	plugins: [require("tailwindcss-animate")],
};

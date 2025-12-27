/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
        extend: {
                fontFamily: {
                        'heading': ['Space Grotesk', 'sans-serif'],
                        'body': ['Inter', 'sans-serif'],
                        'mono': ['JetBrains Mono', 'monospace']
                },
                borderRadius: {
                        lg: 'var(--radius)',
                        md: 'calc(var(--radius) - 2px)',
                        sm: 'calc(var(--radius) - 4px)',
                        '2xl': '1rem',
                        '3xl': '1.5rem'
                },
                colors: {
                        // Dark theme base - deeper blacks
                        dark: {
                                900: '#030305',
                                800: '#07070a',
                                700: '#0b0b10',
                                600: '#101016',
                                500: '#14141c'
                        },
                        // Neon accent colors - tech focused, no pink
                        neon: {
                                purple: '#6d28d9',
                                blue: '#1d4ed8',
                                cyan: '#0e7490',
                                green: '#047857',
                                teal: '#0f766e',
                                orange: '#c2410c'
                        },
                        // Glass colors
                        glass: {
                                white: 'rgba(255, 255, 255, 0.1)',
                                light: 'rgba(255, 255, 255, 0.05)',
                                border: 'rgba(255, 255, 255, 0.15)'
                        },
                        background: 'hsl(var(--background))',
                        foreground: 'hsl(var(--foreground))',
                        card: {
                                DEFAULT: 'hsl(var(--card))',
                                foreground: 'hsl(var(--card-foreground))'
                        },
                        popover: {
                                DEFAULT: 'hsl(var(--popover))',
                                foreground: 'hsl(var(--popover-foreground))'
                        },
                        primary: {
                                DEFAULT: 'hsl(var(--primary))',
                                foreground: 'hsl(var(--primary-foreground))'
                        },
                        secondary: {
                                DEFAULT: 'hsl(var(--secondary))',
                                foreground: 'hsl(var(--secondary-foreground))'
                        },
                        muted: {
                                DEFAULT: 'hsl(var(--muted))',
                                foreground: 'hsl(var(--muted-foreground))'
                        },
                        accent: {
                                DEFAULT: 'hsl(var(--accent))',
                                foreground: 'hsl(var(--accent-foreground))'
                        },
                        destructive: {
                                DEFAULT: 'hsl(var(--destructive))',
                                foreground: 'hsl(var(--destructive-foreground))'
                        },
                        border: 'hsl(var(--border))',
                        input: 'hsl(var(--input))',
                        ring: 'hsl(var(--ring))',
                        chart: {
                                '1': 'hsl(var(--chart-1))',
                                '2': 'hsl(var(--chart-2))',
                                '3': 'hsl(var(--chart-3))',
                                '4': 'hsl(var(--chart-4))',
                                '5': 'hsl(var(--chart-5))'
                        }
                },
                boxShadow: {
                        // Neumorphism shadows - deeper
                        'neu-sm': '4px 4px 8px rgba(0, 0, 0, 0.6), -4px -4px 8px rgba(255, 255, 255, 0.02)',
                        'neu-md': '8px 8px 16px rgba(0, 0, 0, 0.6), -8px -8px 16px rgba(255, 255, 255, 0.02)',
                        'neu-inset': 'inset 4px 4px 8px rgba(0, 0, 0, 0.6), inset -4px -4px 8px rgba(255, 255, 255, 0.02)',
                        // Neon glow shadows - tech colors only
                        'glow-purple': '0 0 15px rgba(109, 40, 217, 0.4), 0 0 30px rgba(109, 40, 217, 0.2)',
                        'glow-blue': '0 0 15px rgba(29, 78, 216, 0.4), 0 0 30px rgba(29, 78, 216, 0.2)',
                        'glow-cyan': '0 0 15px rgba(14, 116, 144, 0.4), 0 0 30px rgba(14, 116, 144, 0.2)',
                        'glow-green': '0 0 15px rgba(4, 120, 87, 0.4), 0 0 30px rgba(4, 120, 87, 0.2)',
                        'glow-sm': '0 0 10px rgba(14, 116, 144, 0.3)',
                        // Glass shadow
                        'glass': '0 8px 32px rgba(0, 0, 0, 0.6)'
                },
                backdropBlur: {
                        'glass': '20px',
                        'glass-lg': '40px'
                },
                backgroundImage: {
                        'gradient-dark': 'linear-gradient(135deg, #030305 0%, #07070a 50%, #0b0b10 100%)',
                        'gradient-radial': 'radial-gradient(ellipse at center, #0b0b10 0%, #030305 100%)',
                        'gradient-neon': 'linear-gradient(135deg, #6d28d9 0%, #1d4ed8 50%, #0e7490 100%)',
                        'gradient-glass': 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)'
                },
                keyframes: {
                        'accordion-down': {
                                from: { height: '0' },
                                to: { height: 'var(--radix-accordion-content-height)' }
                        },
                        'accordion-up': {
                                from: { height: 'var(--radix-accordion-content-height)' },
                                to: { height: '0' }
                        },
                        'float': {
                                '0%, 100%': { transform: 'translateY(0)' },
                                '50%': { transform: 'translateY(-10px)' }
                        },
                        'pulse-glow': {
                                '0%, 100%': { boxShadow: '0 0 15px rgba(14, 116, 144, 0.4)' },
                                '50%': { boxShadow: '0 0 30px rgba(14, 116, 144, 0.6)' }
                        },
                        'shimmer': {
                                '0%': { backgroundPosition: '-200% 0' },
                                '100%': { backgroundPosition: '200% 0' }
                        },
                        'fade-in-up': {
                                '0%': { opacity: '0', transform: 'translateY(20px)' },
                                '100%': { opacity: '1', transform: 'translateY(0)' }
                        },
                        'scale-in': {
                                '0%': { opacity: '0', transform: 'scale(0.95)' },
                                '100%': { opacity: '1', transform: 'scale(1)' }
                        },
                        'glow-pulse': {
                                '0%, 100%': { opacity: '1' },
                                '50%': { opacity: '0.5' }
                        }
                },
                animation: {
                        'accordion-down': 'accordion-down 0.2s ease-out',
                        'accordion-up': 'accordion-up 0.2s ease-out',
                        'float': 'float 3s ease-in-out infinite',
                        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
                        'shimmer': 'shimmer 2s linear infinite',
                        'fade-in-up': 'fade-in-up 0.5s ease-out',
                        'scale-in': 'scale-in 0.3s ease-out',
                        'glow-pulse': 'glow-pulse 2s ease-in-out infinite'
                }
        }
  },
  plugins: [require("tailwindcss-animate")],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Semantic Enterprise Warm Culinary Palette
        surface: {
          canvas: '#FAF8F5',
          card: '#FFFFFF',
          muted: '#F3EFEA',
          subtle: '#EAE4DB',
        },
        ink: {
          primary: '#181412',
          secondary: '#57504B',
          muted: '#8C837C',
        },
        brand: {
          50: '#FDF1EC',
          100: '#FAE2D7',
          200: '#F3C2AE',
          300: '#E89B7D',
          400: '#DA6D46',
          500: '#C8431B', // Artisan Terracotta Primary
          600: '#A83513', // Hover
          700: '#8A2A0E',
          800: '#6D210C',
          900: '#4A1508',
        },
        forest: {
          50: '#ECF5F0',
          100: '#D1E7DC',
          200: '#A7D0BC',
          500: '#1B6B49',
          600: '#145338', // Heritage Emerald Accent
          700: '#0E3D29',
        },
        gold: {
          50: '#FDF8EC',
          100: '#F9ECCB',
          500: '#C88A1E',
          600: '#A66F12',
        },
        // Harmonized legacy tokens so all existing modals inherit the enterprise palette
        nyamleng: {
          50: '#FDF1EC',
          100: '#FAE2D7',
          200: '#F3C2AE',
          300: '#E89B7D',
          400: '#DA6D46',
          500: '#C8431B',
          600: '#A83513',
          700: '#8A2A0E',
          800: '#6D210C',
          900: '#4A1508',
        },
        charcoal: {
          DEFAULT: '#181412',
          light: '#57504B',
          dark: '#0F0C0B',
        },
        parchment: {
          DEFAULT: '#FAF8F5',
          soft: '#F3EFEA',
          card: '#FFFFFF',
          border: '#E7E1D8',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        heading: ['var(--font-jakarta)', 'Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'ambient': '0 1px 2px rgba(24, 20, 18, 0.04), 0 8px 24px -6px rgba(24, 20, 18, 0.06)',
        'ambient-lg': '0 4px 12px rgba(24, 20, 18, 0.06), 0 20px 40px -12px rgba(24, 20, 18, 0.12)',
        'soft-card': '0 1px 2px rgba(24, 20, 18, 0.04), 0 6px 18px -4px rgba(24, 20, 18, 0.05)',
        'floating-cart': '0 12px 32px -6px rgba(24, 20, 18, 0.28)',
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
};

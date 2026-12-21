/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta real do v1: floresta escura, laranja-fóssil e osso.
        brand: {
          DEFAULT: '#e8823a',
          light: '#f3a468',
          dark: '#b8611f',
        },
        ink: {
          DEFAULT: '#14251D',
          alt: '#101E17',
          card: '#1B3127',
          'card-alt': '#223E31',
          border: '#29493A',
        },
        paper: {
          DEFAULT: '#E8E5D9',
          soft: '#B8C2B6',
        },
        fossil: '#A8C686',
        moss: '#286344',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'Segoe UI', 'Arial', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        card: '0 10px 30px rgba(0, 0, 0, 0.35)',
      },
      borderRadius: {
        atlas: '10px',
        'atlas-sm': '6px',
      },
    },
  },
  plugins: [],
}

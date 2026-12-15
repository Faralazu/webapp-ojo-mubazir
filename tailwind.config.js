/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '"Segoe UI"', 'system-ui', 'sans-serif']
      },
      colors: {
        'delta-canvas': '#F4F7F6',
        'warm-sand': '#FAF8F4',
        'atlas-white': '#FFFFFF',
        'delta-border': '#D5E0DD',
        'delta-pine': '#0A3D38',
        'estuary-teal': '#0D5C54',
        'estuary-light': '#E6F2F0',
        'turmeric-amber': '#C88212',
        'turmeric-light': '#FDF4E3',
        'cinnabar-urgent': '#BA3228',
        'cinnabar-light': '#FDECEB',
        'delta-ink': '#142220',
        'silt-muted': '#516460'
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 34, 32, 0.05), 0 6px 18px rgba(13, 92, 84, 0.04)',
        lift: '0 10px 28px rgba(10, 61, 56, 0.10)'
      }
    }
  },
  plugins: []
};

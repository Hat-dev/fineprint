/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Deep institutional blue — primary action color
        trust: {
          50:  '#EBF2FC',
          100: '#CFDDF8',
          200: '#A1BEF2',
          300: '#6E9AE9',
          500: '#2D68D8',
          600: '#2256B8',
          700: '#1B4F9E',   // main action / header
          800: '#153E80',
          900: '#0F2D5F',
        },
        // Warm page background — not stark white, not cold gray
        warm: {
          50:  '#FAFAF7',
          100: '#F4F1EC',
          200: '#EDE8E1',
          300: '#DDD6CD',
          400: '#C8BFB5',
        },
        // Deadline amber — urgent but not alarming
        urgent: {
          50:  '#FFFBF0',
          100: '#FEF3D6',
          200: '#FDD896',
          600: '#C07C00',
          700: '#9C6300',
          800: '#7A4D00',
        },
        // May qualify green
        affirm: {
          50:  '#EDF8F2',
          100: '#D0EEE0',
          700: '#166A3C',
          800: '#115230',
        },
        // Conflict / alert — muted enough not to alarm, clear enough to act
        alert: {
          50:  '#FFF4F4',
          100: '#FDE8E8',
          200: '#FBCECE',
          700: '#C01E1C',
          800: '#9C1917',
          900: '#7B1413',
        },
      },
      fontSize: {
        'xs':  ['0.75rem',   { lineHeight: '1.4' }],
        'sm':  ['0.875rem',  { lineHeight: '1.5' }],
        'base':['1.0625rem', { lineHeight: '1.65' }],   // 17px — legible for stress reading
        'lg':  ['1.125rem',  { lineHeight: '1.6' }],
        'xl':  ['1.25rem',   { lineHeight: '1.45' }],
        '2xl': ['1.5rem',    { lineHeight: '1.3' }],
        '3xl': ['1.875rem',  { lineHeight: '1.2' }],
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};

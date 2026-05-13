/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0a0a0f',
        surface: '#13131f',
        border: '#1f1f32',
        accent: '#7c3aed',
        'accent-hover': '#6d28d9',
        text: '#eeeef5',
        'text-muted': '#8888a0',
        success: '#22c97a',
        danger: '#e01e1e',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}

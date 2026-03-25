/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#9B6B9E',
        secondary: '#5C4166',
        accent: '#60a5fa',
        bg: '#0f0f1a',
        sidebar: '#1a1a2e',
        card: '#1e1e35',
        'code-bg': '#0d1117',
        ink: '#e8e8f0',
        muted: '#9090b0',
        success: '#4ade80',
        error: '#f87171',
        warning: '#fbbf24',
        info: '#60a5fa',
        conceito: '#60a5fa',
        abordagem: '#fbbf24',
        codigo: '#4ade80',
        interpretacao: '#9B6B9E',
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

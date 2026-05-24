/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        j: {
          bg:       '#0a0a0b',
          surface:  '#111114',
          surface2: '#18181c',
          border:   'rgba(255,255,255,0.07)',
          border2:  'rgba(255,255,255,0.12)',
          text:     '#e8e8ea',
          muted:    '#888894',
          dim:      '#4a4a58',
          accent:   '#7f77dd',
          accent2:  '#a09ad8',
        },
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'hsl(var(--bg))',
        fg: 'hsl(var(--fg))',
        panel: 'hsl(var(--panel))',
        panelFg: 'hsl(var(--panel-fg))',
        accent: 'hsl(var(--accent))',
        accentFg: 'hsl(var(--accent-fg))',
        border: 'hsl(var(--border))'
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.06), 0 24px 80px rgba(15,23,42,0.22)'
      },
      backgroundImage: {
        'mesh-dark': 'radial-gradient(circle at top left, rgba(56,189,248,0.14), transparent 28%), radial-gradient(circle at 80% 0%, rgba(251,191,36,0.16), transparent 24%), linear-gradient(180deg, rgba(15,23,42,0.98), rgba(15,23,42,1))',
        'mesh-light': 'radial-gradient(circle at top left, rgba(56,189,248,0.10), transparent 28%), radial-gradient(circle at 80% 0%, rgba(251,191,36,0.12), transparent 24%), linear-gradient(180deg, rgba(248,250,252,1), rgba(241,245,249,1))'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui']
      }
    }
  },
  plugins: []
};

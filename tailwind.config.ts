import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        primary: 'var(--plum)', 'on-primary': '#F9F6F2', secondary: '#B5BC6F', 'on-secondary': '#1A1D00', tertiary: '#D1B9E8', 'on-tertiary': '#241338', surface: 'var(--surface)', 'on-surface': 'var(--on-surface)', 'on-surface-variant': 'var(--on-surface-variant)', 'surface-container': 'var(--surface-container)', 'surface-container-high': 'var(--surface-container-high)', plum: 'var(--plum)', 'on-plum': 'var(--on-plum)', 'plum-muted': 'var(--plum-muted)', 'plum-grid': 'var(--plum-grid)', olive: '#B5BC6F', 'olive-deep': '#828A3E', 'on-olive': '#1A1D00', lavender: '#D1B9E8', 'lavender-deep': '#7A5C9E', 'on-lavender': '#241338', blush: '#EAD1DF', 'on-blush': '#2A1424', outline: 'var(--outline)', 'outline-strong': 'var(--outline-strong)',
      },
      fontFamily: { metric: ['var(--font-crimson)', 'serif'], headline: ['var(--font-commissioner)', 'sans-serif'], title: ['var(--font-commissioner)', 'sans-serif'], body: ['var(--font-commissioner)', 'sans-serif'], label: ['var(--font-commissioner)', 'sans-serif'] },
      fontSize: { 'metric-lg': ['42px', { lineHeight: '46px', letterSpacing: '-0.5px', fontWeight: '400' }], 'metric-md': ['34px', { lineHeight: '38px', letterSpacing: '-0.25px', fontWeight: '400' }], 'headline-lg': ['36px', { lineHeight: '44px', letterSpacing: '-0.4px', fontWeight: '400' }], 'headline-sm': ['22px', { lineHeight: '30px', letterSpacing: '-0.2px', fontWeight: '400' }], 'title-lg': ['19px', { lineHeight: '26px', fontWeight: '500' }], 'body-md': ['15px', { lineHeight: '22px' }], 'body-sm': ['14px', { lineHeight: '20px' }], 'label-md': ['14px', { lineHeight: '20px', fontWeight: '500' }], 'label-sm': ['13px', { lineHeight: '18px' }] },
      spacing: { 'gutter-xs': '4px', 'gutter-sm': '8px', 'gutter-md': '16px', 'gutter-lg': '24px', 'gutter-xl': '32px', section: '36px', 'page-margin': '48px' },
      borderRadius: { sm: '6px', DEFAULT: '8px', md: '10px', lg: '12px' },
    },
  },
  plugins: [],
}
export default config

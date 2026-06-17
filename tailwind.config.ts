import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Tokens institucionales
        primary: '#D9B300',
        'on-primary': '#ffffff',
        'primary-container': '#D9B300',
        'on-primary-container': '#ffffff',
        'primary-fixed': '#FFF2CC',
        'primary-fixed-dim': '#FFE566',
        'on-primary-fixed': '#332A00',
        'on-primary-fixed-variant': '#B89300',
        'inverse-primary': '#FFF2CC',

        secondary: '#0B7A3E',
        'on-secondary': '#ffffff',
        'secondary-container': '#E6F4EA',
        'on-secondary-container': '#086231',
        'secondary-fixed': '#CEEAD6',
        'secondary-fixed-dim': '#A8DAB5',
        'on-secondary-fixed': '#04391C',
        'on-secondary-fixed-variant': '#086231',

        error: '#D92D20',
        'on-error': '#ffffff',
        'error-container': '#FEE4E2',
        'on-error-container': '#7A271A',

        background: '#F8F8F6',
        'on-background': '#191b23',
        surface: '#ffffff',
        'on-surface': '#191b23',
        'surface-variant': '#e1e2ed',
        'on-surface-variant': '#434655',
        'surface-container-low': '#f3f3fe',
        'surface-container': '#ededf9',
        'surface-container-high': '#e7e7f3',
        outline: '#737686',
        'outline-variant': '#c3c6d7',
        'inverse-surface': '#2e3039',
        'inverse-on-surface': '#f0f0fb',
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        lg: '0.5rem',
        xl: '0.75rem',
        '2xl': '1rem',
        full: '9999px',
      },
      spacing: {
        gutter: '16px',
        'container-padding': '24px',
        'stack-md': '16px',
        'stack-lg': '32px',
        'stack-sm': '8px',
        unit: '4px',
      },
      fontFamily: {
        'body-md': ['Inter', 'sans-serif'],
        display: ['Inter', 'sans-serif'],
        'body-lg': ['Inter', 'sans-serif'],
        'label-md': ['Inter', 'sans-serif'],
        'headline-lg-mobile': ['Inter', 'sans-serif'],
        'label-sm': ['Inter', 'sans-serif'],
        'headline-md': ['Inter', 'sans-serif'],
        'headline-lg': ['Inter', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      fontSize: {
        'body-md': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        display: ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'label-md': ['13px', { lineHeight: '18px', fontWeight: '500' }],
        'headline-lg-mobile': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.02em', fontWeight: '500' }],
        'headline-md': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'headline-lg': ['24px', { lineHeight: '32px', letterSpacing: '-0.01em', fontWeight: '600' }],
      },
    },
  },
  plugins: [],
};

export default config;

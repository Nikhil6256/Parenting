import type { Config } from 'tailwindcss';

// The design lives in app/site.css. Tailwind supplies the reset and one-off utilities.
const config: Config = {
  content: ['./components/**/*.{ts,tsx}', './app/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [],
};

export default config;

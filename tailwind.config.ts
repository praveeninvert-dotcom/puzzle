import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        purple: 'var(--color-purple)',
        'purple-light': 'var(--color-purple-light)',
        'purple-muted': 'var(--color-purple-muted)',
        bg: 'var(--color-bg)',
        'surface-1': 'var(--color-surface-1)',
        'surface-2': 'var(--color-surface-2)',
        'text-primary': 'var(--color-text-primary)',
        'text-secondary': 'var(--color-text-secondary)',
        'text-muted': 'var(--color-text-muted)',
        success: 'var(--color-success)',
        'success-bg': 'var(--color-success-bg)',
        error: 'var(--color-error)',
        'error-bg': 'var(--color-error-bg)',
        ghost: 'var(--color-ghost)',
        'ghost-border': 'var(--color-ghost-border)',
        'snap-flash': 'var(--color-snap-flash)',
        border: 'var(--color-border)',
        'border-subtle': 'var(--color-border-subtle)',
        ring: 'var(--color-ring)',
      },
      fontFamily: {
        sans: ['var(--font-geist)'],
      },
    },
  },
  plugins: [],
}

export default config

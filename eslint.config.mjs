import { FlatCompat } from '@eslint/eslintrc'

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
})

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    ignores: ['playwright-report/**', 'test-results/**', 'playwright/.cache/**', '.next/**', 'next-env.d.ts'],
  },
  {
    rules: {
      'no-console': ['warn', { allow: ['error'] }],
    },
  },
]

export default eslintConfig

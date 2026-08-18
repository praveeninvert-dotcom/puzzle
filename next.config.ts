import type { NextConfig } from 'next'
import path from 'node:path'
import bundleAnalyzer from '@next/bundle-analyzer'

const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === 'true' })

/**
 * connect-src and img-src include assets.kitbitz.art (not just kitbitz.art) because
 * prepare_asset_pack resolves SVGs to assets.kitbitz.art CDN URLs — verified against
 * the live MCP endpoint on 2026-08-18, after Kitbitz migrated off raw.githubusercontent.com.
 * SECURITY-STANDARDS.md's original cdn.kitbitz.art-only policy would silently block every
 * SVG fetch.
 */
/**
 * Next.js dev mode's HMR runtime evaluates code via eval(), which the
 * production-hardened script-src below blocks outright — the entire
 * client bundle fails to execute in dev, leaving a static, unhydrated
 * page. 'unsafe-eval' is added only outside production so `npm run dev`
 * is actually testable in a real browser; the deployed CSP is unchanged.
 */
const scriptSrc =
  process.env.NODE_ENV === 'production' ? "script-src 'self' 'unsafe-inline'" : "script-src 'self' 'unsafe-inline' 'unsafe-eval'"

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      scriptSrc,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://assets.kitbitz.art",
      "connect-src 'self' https://kitbitz.art https://assets.kitbitz.art",
      "font-src 'self' https://fonts.gstatic.com",
    ].join('; '),
  },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(__dirname),
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
}

export default withBundleAnalyzer(nextConfig)

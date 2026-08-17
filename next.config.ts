import type { NextConfig } from 'next'
import path from 'node:path'

/**
 * connect-src includes raw.githubusercontent.com (not just kitbitz.art) because
 * prepare_asset_pack resolves SVGs to raw.githubusercontent.com CDN URLs — verified
 * against the live MCP endpoint on 2026-08-17. SECURITY-STANDARDS.md's original
 * cdn.kitbitz.art-only policy would silently block every SVG fetch.
 */
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "connect-src 'self' https://kitbitz.art https://raw.githubusercontent.com",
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

export default nextConfig

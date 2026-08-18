import { NextResponse } from 'next/server'

export function middleware() {
  const response = NextResponse.next()

  const scriptSrc =
    process.env.NODE_ENV === 'production'
      ? "script-src 'self' 'unsafe-inline'"
      : "script-src 'self' 'unsafe-inline' 'unsafe-eval'"

  response.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      scriptSrc,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://assets.kitbitz.art",
      "connect-src 'self' https://kitbitz.art https://assets.kitbitz.art",
      "font-src 'self' https://fonts.gstatic.com",
    ].join('; ')
  )

  return response
}

export const config = {
  matcher: '/:path*',
}

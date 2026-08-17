import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })

export const metadata: Metadata = {
  title: 'Kitbitz Puzzle — Daily Room Decoration Puzzle',
  description: 'A daily room-decoration drag-and-drop puzzle built with Kitbitz hand-drawn illustrations.',
  openGraph: {
    title: 'Kitbitz Puzzle',
    description: 'A daily room-decoration drag-and-drop puzzle built with Kitbitz hand-drawn illustrations.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <head>
        {/*
          Puzzle SVGs are fetched client-side from these origins on load
          (see lib/kitbitz.ts) and are the effective LCP-blocking resource
          in this no-backend architecture — preconnect lets the handshake
          happen in parallel with JS parse/hydrate instead of after.
        */}
        <link rel="preconnect" href="https://kitbitz.art" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://raw.githubusercontent.com" crossOrigin="anonymous" />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#puzzle-canvas"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-surface-1 focus:text-text-primary focus:rounded-lg focus:ring-2 focus:ring-purple focus:shadow-md"
        >
          Skip to puzzle
        </a>
        <main>{children}</main>
      </body>
    </html>
  )
}

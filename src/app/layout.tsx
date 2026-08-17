import type { Metadata } from 'next'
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="font-sans antialiased">
        <a
          href="#puzzle-canvas"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-surface-1 focus:text-text-primary focus:rounded-lg focus:ring-2 focus:ring-purple focus:shadow-md"
        >
          Skip to puzzle
        </a>
        {children}
      </body>
    </html>
  )
}

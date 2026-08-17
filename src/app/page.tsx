import type { Metadata } from 'next'
import { getTodaysLevel, getUTCDateString } from '@/lib/levels'
import { PuzzleShell } from '@/components/puzzle'

// getTodaysLevel() reads new Date() — not a Next.js "dynamic API" the static
// analyzer recognizes, so without this the page would prerender once at
// build time and freeze that day's level for every visitor until the next
// deploy, silently breaking the entire "new puzzle every UTC day" premise.
export const dynamic = 'force-dynamic'

function formatTitle(): string {
  const level = getTodaysLevel()
  const dateLabel = new Date(`${getUTCDateString()}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return `${level.name} — Kitbitz Puzzle · ${dateLabel}`
}

export function generateMetadata(): Metadata {
  const title = formatTitle()
  return {
    title,
    openGraph: { title },
  }
}

export default function Home() {
  const level = getTodaysLevel()
  return <PuzzleShell level={level} />
}

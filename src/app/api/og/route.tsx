import { ImageResponse } from 'next/og'
import { getUTCDateString } from '@/lib/levels'

export const runtime = 'edge'

const PUZZLE_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const NAME_MAX_LENGTH = 50
const DEFAULT_LEVEL_NAME = "Today's Room"

function formatPuzzleDate(dateString: string): string {
  return new Date(`${dateString}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function sanitizeName(rawName: string | null): string {
  if (!rawName) return DEFAULT_LEVEL_NAME
  const stripped = rawName.replace(/<[^>]*>/g, '').trim()
  return stripped.slice(0, NAME_MAX_LENGTH) || DEFAULT_LEVEL_NAME
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)

  const rawPuzzle = searchParams.get('puzzle') ?? ''
  const puzzle = PUZZLE_DATE_PATTERN.test(rawPuzzle) ? rawPuzzle : getUTCDateString()
  const name = sanitizeName(searchParams.get('name'))
  const formattedDate = formatPuzzleDate(puzzle)

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f5f0eb',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 40,
            fontWeight: 700,
            color: '#5a3d8a',
            marginBottom: 32,
          }}
        >
          Kitbitz Puzzle
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 64,
            fontWeight: 700,
            color: '#1a1410',
            textAlign: 'center',
            maxWidth: 960,
            marginBottom: 24,
          }}
        >
          {name}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 28,
            color: '#6b5f56',
          }}
        >
          {formattedDate}
        </div>
        <div
          style={{
            display: 'flex',
            position: 'absolute',
            bottom: 32,
            right: 40,
            fontSize: 22,
            color: '#9e8f84',
          }}
        >
          kitbitz.art
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  )
}

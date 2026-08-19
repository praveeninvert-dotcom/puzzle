'use client'

import { useEffect, useRef, useState } from 'react'
import { formatElapsed } from '@/hooks/use-timer'
import { encodePuzzleURL, captureSceneImage } from '@/lib/share'
import { getUTCDateString } from '@/lib/levels'
import { cn } from '@/lib/utils/cn'
import type { Level } from '@/types/puzzle'
import type { LevelScore } from '@/types/memory-puzzle'

const FOCUSABLE_SELECTOR = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
const COPIED_FEEDBACK_MS = 2000
const STAR_COUNT = 3

interface CompletionCardProps {
  elapsed: number
  level: Level
  streak: number
  levelScore?: LevelScore | null
  onReset: () => void
  className?: string
}

function starsDisplay(stars: number): string {
  return '★'.repeat(stars) + '☆'.repeat(STAR_COUNT - stars)
}

function starsEmoji(stars: number): string {
  // 0 stars gets a growing-seedling, not a failure mark — this is a cozy game.
  if (stars === 0) return '🌱'
  return '⭐'.repeat(stars)
}

function buildShareText(level: Level, levelScore: LevelScore | null, streak: number, time: string, url: string): string {
  const lines = [`Kitbitz Puzzle — ${level.name}`]
  if (levelScore) {
    lines.push(starsEmoji(levelScore.stars))
    lines.push(`${levelScore.totalScore}/100 · ${time} · ${streak}🔥`)
  } else {
    lines.push(`${time} · ${streak}🔥`)
  }
  lines.push(`Play today's: ${url}`)
  return lines.join('\n')
}

export function CompletionCard({ elapsed, level, streak, levelScore = null, onReset, className }: CompletionCardProps) {
  const [copied, setCopied] = useState(false)
  const [pngUrl, setPngUrl] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    void captureSceneImage('puzzle-canvas').then((result) => {
      if (!cancelled) setPngUrl(result)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onReset()
        return
      }
      if (event.key !== 'Tab') return

      const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      if (!focusables || focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onReset])

  async function handleCopyLink() {
    const url = encodePuzzleURL(getUTCDateString())
    const text = buildShareText(level, levelScore, streak, formatElapsed(elapsed), url)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS)
    } catch (err) {
      console.error('[CompletionCard] Clipboard write failed:', err)
    }
  }

  function handleDownload() {
    if (!pngUrl) return
    const link = document.createElement('a')
    link.href = pngUrl
    link.download = `kitbitz-puzzle-${level.id}.png`
    link.click()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="completion-title"
      ref={dialogRef}
      className={cn(
        'absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-xl animate-fade-in',
        className,
      )}
    >
      <div className="bg-surface-1 rounded-xl border border-border p-6 max-w-sm w-full mx-4 space-y-4">
        <h2 id="completion-title" className="text-xl font-semibold text-text-primary">
          Room complete 🎉
        </h2>
        <p className="text-sm text-text-secondary">{level.name}</p>

        {streak > 0 && (
          <p className="text-sm font-medium text-success bg-success-bg px-3 py-1 rounded-full inline-block">
            🔥 {streak}-day streak
          </p>
        )}

        {levelScore && (
          <div className="space-y-1">
            <p aria-label={`${levelScore.stars} of ${STAR_COUNT} stars`} className="text-2xl tracking-wider text-purple">
              {starsDisplay(levelScore.stars)}
            </p>
            <p className="text-3xl font-semibold text-text-primary tabular-nums">{levelScore.totalScore}/100</p>
            <p className="text-xs text-text-secondary">
              {levelScore.perfectPlacements} of {level.pieces.length} pieces in perfect position
            </p>
            {levelScore.watchAgainUsed && <p className="text-xs text-text-muted">Used replay</p>}
          </div>
        )}

        <p className="text-3xl font-semibold text-purple tabular-nums">{formatElapsed(elapsed)}</p>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            autoFocus
            onClick={handleCopyLink}
            className="px-4 py-2 text-sm rounded-lg bg-purple text-white hover:bg-purple-light transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {copied ? 'Copied!' : 'Copy link'}
          </button>

          {pngUrl && (
            <button
              type="button"
              onClick={handleDownload}
              className="px-4 py-2 text-sm rounded-lg bg-surface-2 text-text-primary border border-border hover:bg-border-subtle transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Download PNG
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2 text-sm rounded-lg text-text-secondary hover:text-text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Play again
          </button>
        </div>
      </div>
    </div>
  )
}

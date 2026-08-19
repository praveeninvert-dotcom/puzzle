'use client'

import { useEffect, useRef, useState } from 'react'
import { DraggablePiece } from './draggable-piece'
import { cn } from '@/lib/utils/cn'
import type { WrongDropEvent } from '@/hooks/use-puzzle'
import type { Level, PuzzleState } from '@/types/puzzle'

/** Matches styles/animations.css's anim-piece-exit-tray duration. */
const EXIT_ANIMATION_MS = 300

interface PiecesTrayProps {
  level: Level
  svgs: Record<string, string>
  state: PuzzleState
  wrongDrop?: WrongDropEvent | null
  onKeyboardPlace: (pieceId: string) => void
  className?: string
}

export function PiecesTray({ level, svgs, state, wrongDrop = null, onKeyboardPlace, className }: PiecesTrayProps) {
  const trayPieces = level.pieces.filter((piece) => state.pieces[piece.id] === 'tray')
  const trayGridRef = useRef<HTMLDivElement>(null)
  const prevCountRef = useRef(trayPieces.length)
  const prevPiecesRef = useRef(state.pieces)
  const [exitingIds, setExitingIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    // A piece just left the tray (locked or picked up) — move focus to the
    // next unplaced piece per ACCESSIBILITY-STANDARDS.md's keyboard fallback
    // contract, rather than leaving it to inconsistent browser default focus.
    if (trayPieces.length < prevCountRef.current) {
      trayGridRef.current?.querySelector('button')?.focus()
    }
    prevCountRef.current = trayPieces.length
  }, [trayPieces.length])

  useEffect(() => {
    // A piece just locked — keep rendering it in the tray for one more beat
    // so anim-piece-exit-tray can play, instead of it vanishing instantly
    // (state.pieces flips to 'locked' well before the CSS animation finishes).
    const prevPieces = prevPiecesRef.current
    const justLocked = level.pieces.filter((piece) => prevPieces[piece.id] !== 'locked' && state.pieces[piece.id] === 'locked')
    prevPiecesRef.current = state.pieces
    if (justLocked.length === 0) return

    setExitingIds((current) => {
      const next = new Set(current)
      justLocked.forEach((piece) => next.add(piece.id))
      return next
    })

    const timers = justLocked.map((piece) =>
      setTimeout(() => {
        setExitingIds((current) => {
          const next = new Set(current)
          next.delete(piece.id)
          return next
        })
      }, EXIT_ANIMATION_MS),
    )
    return () => timers.forEach(clearTimeout)
  }, [level.pieces, state.pieces])

  const exitingPieces = level.pieces.filter((piece) => exitingIds.has(piece.id))

  return (
    <section
      aria-label="Piece tray — drag or press Enter to place pieces"
      className={cn('sticky bottom-0 z-20 mx-auto w-full', className)}
    >
      <h2 className="sr-only">Available pieces</h2>
      <div
        className="flex items-center gap-3 overflow-x-auto rounded-2xl p-3"
        style={{ background: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(8px)' }}
        ref={trayGridRef}
      >
        {trayPieces.map((piece) => (
          <DraggablePiece
            key={wrongDrop?.pieceId === piece.id ? `${piece.id}-${wrongDrop.token}` : piece.id}
            piece={piece}
            svgMarkup={svgs[piece.kitbitzId] ?? ''}
            state={state.pieces[piece.id] ?? 'tray'}
            onKeyboardPlace={onKeyboardPlace}
            isReturning={wrongDrop?.pieceId === piece.id}
          />
        ))}
        {exitingPieces.map((piece) => (
          <div
            key={`exiting-${piece.id}`}
            aria-hidden="true"
            className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-white p-2 shadow-[0_2px_8px_rgba(0,0,0,0.12)] anim-piece-exit-tray"
          >
            <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: svgs[piece.kitbitzId] ?? '' }} />
          </div>
        ))}
      </div>
    </section>
  )
}

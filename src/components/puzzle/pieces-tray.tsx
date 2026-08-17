'use client'

import { useEffect, useRef } from 'react'
import { DraggablePiece } from './draggable-piece'
import type { Level, PuzzleState } from '@/types/puzzle'

interface PiecesTrayProps {
  level: Level
  svgs: Record<string, string>
  state: PuzzleState
  onKeyboardPlace: (pieceId: string) => void
  className?: string
}

export function PiecesTray({ level, svgs, state, onKeyboardPlace, className }: PiecesTrayProps) {
  const trayPieces = level.pieces.filter((piece) => state.pieces[piece.id] === 'tray')
  const trayGridRef = useRef<HTMLDivElement>(null)
  const prevCountRef = useRef(trayPieces.length)

  useEffect(() => {
    // A piece just left the tray (locked or picked up) — move focus to the
    // next unplaced piece per ACCESSIBILITY-STANDARDS.md's keyboard fallback
    // contract, rather than leaving it to inconsistent browser default focus.
    if (trayPieces.length < prevCountRef.current) {
      trayGridRef.current?.querySelector('button')?.focus()
    }
    prevCountRef.current = trayPieces.length
  }, [trayPieces.length])

  return (
    <section aria-label="Piece tray — drag or press Enter to place pieces" className={className}>
      <h2 className="sr-only">Available pieces</h2>
      <div className="pieces-tray" ref={trayGridRef}>
        {trayPieces.map((piece) => (
          <DraggablePiece
            key={piece.id}
            piece={piece}
            svgMarkup={svgs[piece.kitbitzId] ?? ''}
            state={state.pieces[piece.id] ?? 'tray'}
            onKeyboardPlace={onKeyboardPlace}
          />
        ))}
      </div>
    </section>
  )
}

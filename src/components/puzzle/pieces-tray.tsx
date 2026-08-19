'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils/cn'
import type { Level } from '@/types/puzzle'

interface PiecesTrayProps {
  level: Level
  svgs: Record<string, string>
  trayPieceIds: string[]
  selectedPieceId: string | null
  onSelect: (pieceId: string) => void
  onDeselect: () => void
  className?: string
}

export function PiecesTray({ level, svgs, trayPieceIds, selectedPieceId, onSelect, onDeselect, className }: PiecesTrayProps) {
  const trayGridRef = useRef<HTMLDivElement>(null)
  const prevCountRef = useRef(trayPieceIds.length)

  useEffect(() => {
    // A piece just left the tray (placed) — move focus to the next
    // available piece per ACCESSIBILITY-STANDARDS.md's keyboard fallback
    // contract, rather than leaving it to inconsistent browser default focus.
    if (trayPieceIds.length < prevCountRef.current) {
      trayGridRef.current?.querySelector('button')?.focus()
    }
    prevCountRef.current = trayPieceIds.length
  }, [trayPieceIds.length])

  const trayPieces = level.pieces.filter((piece) => trayPieceIds.includes(piece.id))

  function handleActivate(pieceId: string) {
    if (selectedPieceId === pieceId) {
      onDeselect()
    } else {
      onSelect(pieceId)
    }
  }

  return (
    <section aria-label="Piece tray — select a piece to place" className={cn('sticky bottom-0 z-20 mx-auto w-full', className)}>
      <h2 className="sr-only">Available pieces</h2>
      <div
        ref={trayGridRef}
        className="flex min-h-[96px] items-center gap-3 overflow-x-auto rounded-2xl p-3"
        style={{ background: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(8px)' }}
      >
        {trayPieces.length === 0 ? (
          <p className="mx-auto animate-fade-in text-sm text-text-secondary">All pieces placed!</p>
        ) : (
          trayPieces.map((piece) => {
            const isSelected = selectedPieceId === piece.id
            return (
              <button
                key={piece.id}
                type="button"
                aria-label={piece.label}
                aria-pressed={isSelected}
                onClick={() => handleActivate(piece.id)}
                className={cn(
                  'flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full border-none bg-white p-2 shadow-[0_2px_8px_rgba(0,0,0,0.12)]',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                  isSelected && 'anim-piece-select',
                )}
              >
                <div
                  role="img"
                  aria-label={`${piece.label} puzzle piece`}
                  className="h-full w-full"
                  dangerouslySetInnerHTML={{ __html: svgs[piece.kitbitzId] ?? '' }}
                />
              </button>
            )
          })
        )}
      </div>
    </section>
  )
}

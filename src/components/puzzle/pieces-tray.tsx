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
    <section
      aria-label="Piece tray — select a piece to place"
      className={cn('absolute inset-x-0 bottom-0 z-40 border-t border-white/20', className)}
      style={{ height: 'var(--tray-h)', background: 'rgba(255, 255, 255, 0.15)', backdropFilter: 'blur(16px)' }}
    >
      <h2 className="sr-only">Available pieces</h2>
      <div ref={trayGridRef} className="flex h-full items-center gap-3 overflow-x-auto px-3">
        {trayPieces.length === 0 ? (
          <p className="mx-auto animate-fade-in text-sm text-white" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>
            All pieces placed!
          </p>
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
                  'flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-none bg-white p-2 shadow-[0_2px_8px_rgba(0,0,0,0.12)] md:h-[72px] md:w-[72px]',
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

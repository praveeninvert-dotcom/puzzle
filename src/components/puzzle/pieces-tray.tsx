'use client'

import { useDraggable } from '@dnd-kit/core'
import { cn } from '@/lib/utils/cn'
import type { PieceConfig } from '@/types/puzzle'

interface PiecesTrayProps {
  trayPieces: PieceConfig[]
  svgs: Record<string, string>
  className?: string
}

interface TrayPieceProps {
  piece: PieceConfig
  svgMarkup: string
}

function TrayPiece({ piece, svgMarkup }: TrayPieceProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: piece.id })

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      aria-label={piece.label}
      role="img"
      className={cn(
        'flex h-14 w-14 shrink-0 touch-none cursor-grab items-center justify-center rounded-full border-none bg-white p-2 shadow-[0_2px_8px_rgba(0,0,0,0.12)] md:h-[72px] md:w-[72px]',
        isDragging && 'opacity-40',
      )}
    >
      <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
    </div>
  )
}

export function PiecesTray({ trayPieces, svgs, className }: PiecesTrayProps) {
  return (
    <section
      aria-label="Piece tray — drag a piece onto the scene"
      className={cn('absolute inset-x-0 bottom-0 z-40 border-t border-white/20', className)}
      style={{ height: 'var(--tray-h)', background: 'rgba(255, 255, 255, 0.15)', backdropFilter: 'blur(16px)' }}
    >
      <h2 className="sr-only">Available pieces</h2>
      <div className="flex h-full items-center gap-3 overflow-x-auto px-3">
        {trayPieces.length === 0 ? (
          <p className="mx-auto animate-fade-in text-sm text-white" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>
            All pieces placed!
          </p>
        ) : (
          trayPieces.map((piece) => <TrayPiece key={piece.id} piece={piece} svgMarkup={svgs[piece.kitbitzId] ?? ''} />)
        )}
      </div>
    </section>
  )
}

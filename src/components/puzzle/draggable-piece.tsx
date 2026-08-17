'use client'

import { useDraggable } from '@dnd-kit/core'
import { cn } from '@/lib/utils/cn'
import type { PieceConfig, PieceState } from '@/types/puzzle'

interface DraggablePieceProps {
  piece: PieceConfig
  svgMarkup: string
  state: PieceState
  onKeyboardPlace: (pieceId: string) => void
}

export function DraggablePiece({ piece, svgMarkup, state, onKeyboardPlace }: DraggablePieceProps) {
  const isLocked = state === 'locked'
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: piece.id,
    disabled: isLocked,
  })

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined

  return (
    <button
      ref={setNodeRef}
      type="button"
      data-testid="tray-piece"
      disabled={isLocked}
      style={style}
      className={cn(
        'flex items-center justify-center p-2 rounded-lg bg-surface-2 border border-border-subtle',
        'touch-none cursor-grab active:cursor-grabbing',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        isDragging && 'z-10 opacity-90',
        isLocked && 'opacity-0 pointer-events-none',
      )}
      {...listeners}
      {...attributes}
      aria-label={`${piece.label} — press Enter to place in target position`}
      aria-pressed={isLocked}
      aria-disabled={isLocked}
      onKeyDown={(event) => {
        listeners?.onKeyDown?.(event)
        if ((event.key === 'Enter' || event.key === ' ') && !isLocked) {
          event.preventDefault()
          onKeyboardPlace(piece.id)
        }
      }}
    >
      <div
        role="img"
        aria-label={`${piece.label} puzzle piece`}
        className="w-full h-16"
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />
    </button>
  )
}

'use client'

import { useDraggable } from '@dnd-kit/core'
import { cn } from '@/lib/utils/cn'
import type { PieceConfig, PieceState } from '@/types/puzzle'

interface DraggablePieceProps {
  piece: PieceConfig
  svgMarkup: string
  state: PieceState
  onKeyboardPlace: (pieceId: string) => void
  /** True for the render right after this piece bounced back from a missed drop. */
  isReturning?: boolean
}

export function DraggablePiece({ piece, svgMarkup, state, onKeyboardPlace, isReturning }: DraggablePieceProps) {
  const isLocked = state === 'locked'
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: piece.id,
    disabled: isLocked,
  })

  // dnd-kit's translate3d lives on this outer, ref'd element (it must track
  // the pointer). The lift/return scale+rotate+shadow animation lives on the
  // inner card below so the two transforms never fight over the same property.
  const positionStyle = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined

  return (
    <button
      ref={setNodeRef}
      type="button"
      data-testid="tray-piece"
      disabled={isLocked}
      style={positionStyle}
      className={cn(
        'shrink-0 touch-none rounded-full border-none bg-transparent p-0 cursor-grab active:cursor-grabbing',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        isDragging && 'z-10',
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
        className={cn(
          'flex h-[72px] w-[72px] items-center justify-center rounded-full bg-white p-2 shadow-[0_2px_8px_rgba(0,0,0,0.12)]',
          isDragging && 'anim-piece-lift',
          !isDragging && isReturning && 'anim-piece-return',
        )}
      >
        <div
          role="img"
          aria-label={`${piece.label} puzzle piece`}
          className="h-full w-full"
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      </div>
    </button>
  )
}

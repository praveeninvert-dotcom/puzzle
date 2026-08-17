'use client'

import { forwardRef } from 'react'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import { cn } from '@/lib/utils/cn'
import type { Level, PuzzleState } from '@/types/puzzle'

export const CANVAS_DROPPABLE_ID = 'puzzle-canvas'

interface PuzzleCanvasProps {
  level: Level
  svgs: Record<string, string>
  state: PuzzleState
  snapAnnouncement: string
  onKeyboardPlace: (pieceId: string) => void
  className?: string
}

interface GhostOutlineProps {
  target: { x: number; y: number; w: number; h: number }
}

function GhostOutline({ target }: GhostOutlineProps) {
  return (
    <div
      className="absolute border-2 border-dashed rounded-sm pointer-events-none"
      style={{
        left: `${target.x}%`,
        top: `${target.y}%`,
        width: `${target.w}%`,
        height: `${target.h}%`,
        borderColor: 'var(--color-ghost-border)',
        backgroundColor: 'var(--color-ghost)',
        transform: 'translate(-50%, -50%)',
      }}
      aria-hidden="true"
    />
  )
}

interface PlacedPieceProps {
  pieceId: string
  label: string
  svgMarkup: string
  target: { w: number; h: number }
  position: { x: number; y: number }
  onKeyboardPlace: (pieceId: string) => void
}

/** A piece dropped outside its snap radius — still draggable so the player can retry. */
function PlacedPiece({ pieceId, label, svgMarkup, target, position, onKeyboardPlace }: PlacedPieceProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: pieceId })

  const dragTransform = transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : ''

  return (
    <button
      ref={setNodeRef}
      type="button"
      data-testid="tray-piece"
      aria-label={`${label} — dropped, drag or press Enter to place in target position`}
      className={cn(
        'absolute touch-none cursor-grab active:cursor-grabbing bg-transparent border-none p-0',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        isDragging && 'z-10 opacity-90',
      )}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        width: `${target.w}%`,
        height: `${target.h}%`,
        transform: `translate(-50%, -50%) ${dragTransform}`,
      }}
      {...listeners}
      {...attributes}
      onKeyDown={(event) => {
        listeners?.onKeyDown?.(event)
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onKeyboardPlace(pieceId)
        }
      }}
    >
      <div
        role="img"
        aria-label={`${label} puzzle piece`}
        className="w-full h-full"
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />
    </button>
  )
}

interface LockedPieceProps {
  label: string
  svgMarkup: string
  target: { x: number; y: number; w: number; h: number }
  entranceAnimation: string
  ambientAnimation?: string
}

function LockedPiece({ label, svgMarkup, target, entranceAnimation, ambientAnimation }: LockedPieceProps) {
  return (
    <div
      role="img"
      aria-label={`${label} puzzle piece, placed`}
      className={cn('absolute', entranceAnimation, ambientAnimation)}
      style={{
        left: `${target.x}%`,
        top: `${target.y}%`,
        width: `${target.w}%`,
        height: `${target.h}%`,
        transform: 'translate(-50%, -50%)',
      }}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  )
}

export const PuzzleCanvas = forwardRef<HTMLDivElement, PuzzleCanvasProps>(function PuzzleCanvas(
  { level, svgs, state, snapAnnouncement, onKeyboardPlace, className },
  ref,
) {
  const { setNodeRef } = useDroppable({ id: CANVAS_DROPPABLE_ID })

  return (
    <div
      role="region"
      aria-label="Puzzle canvas — drop furniture pieces here"
      id="puzzle-canvas"
      tabIndex={-1}
      className={cn(
        'puzzle-canvas focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        level.backgroundClass,
        className,
      )}
      ref={(node) => {
        setNodeRef(node)
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      }}
    >
      <div aria-hidden="true">
        {level.pieces
          .filter((piece) => state.pieces[piece.id] !== 'locked')
          .map((piece) => (
            <GhostOutline key={piece.id} target={piece.target} />
          ))}
      </div>

      {level.pieces.map((piece) => {
        const pieceState = state.pieces[piece.id]
        const svgMarkup = svgs[piece.kitbitzId] ?? ''

        if (pieceState === 'locked') {
          return (
            <LockedPiece
              key={piece.id}
              label={piece.label}
              svgMarkup={svgMarkup}
              target={piece.target}
              entranceAnimation={piece.animation.entrance}
              ambientAnimation={state.complete ? piece.animation.ambient : undefined}
            />
          )
        }

        if (pieceState === 'placed') {
          const position = state.positions[piece.id] ?? { x: piece.target.x, y: piece.target.y }
          return (
            <PlacedPiece
              key={piece.id}
              pieceId={piece.id}
              label={piece.label}
              svgMarkup={svgMarkup}
              target={piece.target}
              position={position}
              onKeyboardPlace={onKeyboardPlace}
            />
          )
        }

        return null
      })}

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {snapAnnouncement}
      </div>
    </div>
  )
})

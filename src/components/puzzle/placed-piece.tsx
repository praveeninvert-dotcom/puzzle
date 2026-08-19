'use client'

import { useDraggable } from '@dnd-kit/core'
import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils/cn'
import type { PuzzlePhase } from '@/types/memory-puzzle'

type AnimationState = 'placing' | 'correct' | 'wrong' | 'settled'

const ASSEMBLY_PHASES: PuzzlePhase[] = ['assembling', 'watching']

interface PlacedPieceProps {
  pieceId: string
  label: string
  svgMarkup: string
  size: { w: number; h: number }
  position: { x: number; y: number }
  phase: PuzzlePhase
  className?: string
  /** Assembly mode (phase 'assembling' | 'watching') */
  enterClass?: string
  ambientClass?: string
  isSettled?: boolean
  showAmbient?: boolean
  isScattering?: boolean
  /** Placement mode (phase 'placing' | 'scoring' | 'complete') */
  animationState?: AnimationState
  isCorrect?: boolean
  /** Extra inline style, merged under position/size — used for scatter's --scatter-x/y/rotate vars. */
  extraStyle?: CSSProperties
}

/**
 * Renders a single piece SVG at an absolute percentage position on the
 * canvas — the one presentational piece-renderer PuzzleCanvas uses for both
 * the assembly sequence (position = target, entrance/ambient classes) and
 * placement (position = wherever the player clicked, correctness classes).
 */
export function PlacedPiece({
  pieceId,
  label,
  svgMarkup,
  size,
  position,
  phase,
  className,
  enterClass,
  ambientClass,
  isSettled,
  showAmbient,
  isScattering,
  animationState,
  isCorrect = false,
  extraStyle,
}: PlacedPieceProps) {
  const isAssemblyMode = ASSEMBLY_PHASES.includes(phase)
  const isMisplaced = !isAssemblyMode && (animationState === 'wrong' || animationState === 'settled') && !isCorrect
  const isSettledIncorrect = !isAssemblyMode && animationState === 'settled' && !isCorrect

  // Called unconditionally (rules of hooks) — only wired up as an active
  // draggable once the piece has settled into a wrong spot, matching
  // DRAG_START's own guard in use-puzzle.ts (a correct piece never drags).
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: pieceId, disabled: !isMisplaced })

  const animationClass = isAssemblyMode
    ? isScattering
      ? 'anim-scatter'
      : showAmbient
        ? ambientClass
        : isSettled
          ? 'anim-settle-in'
          : enterClass
    : animationState === 'correct'
      ? 'anim-correct-flash'
      : animationState === 'wrong'
        ? 'anim-wrong-pulse'
        : undefined

  const style: CSSProperties = {
    ...extraStyle,
    left: `${position.x}%`,
    top: `${position.y}%`,
    width: `${size.w}%`,
    height: `${size.h}%`,
    transform: 'translate(-50%, -50%)',
    opacity: isSettledIncorrect ? 0.7 : undefined,
  }

  const sharedClassName = cn('absolute', animationClass, isSettledIncorrect && 'saturate-[0.6]', className)

  if (isMisplaced) {
    return (
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        data-piece-id={pieceId}
        role="img"
        aria-label={`${label} — misplaced, drag to reposition`}
        className={cn(sharedClassName, 'cursor-grab touch-none', isDragging && 'opacity-40')}
        style={style}
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={`${label} — placed`}
      data-piece-id={pieceId}
      className={cn(sharedClassName, 'cursor-default')}
      style={style}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  )
}

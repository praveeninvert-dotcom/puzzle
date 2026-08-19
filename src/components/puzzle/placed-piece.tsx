'use client'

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
  onReselect?: (pieceId: string) => void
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
  onReselect,
  extraStyle,
}: PlacedPieceProps) {
  const isAssemblyMode = ASSEMBLY_PHASES.includes(phase)
  const isMisplaced = !isAssemblyMode && (animationState === 'wrong' || animationState === 'settled') && !isCorrect
  const isSettledIncorrect = !isAssemblyMode && animationState === 'settled' && !isCorrect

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

  if (isMisplaced && onReselect) {
    return (
      <button
        type="button"
        data-piece-id={pieceId}
        onClick={() => onReselect(pieceId)}
        aria-label={`${label} — misplaced, press Enter to pick it back up`}
        className={cn(sharedClassName, 'cursor-pointer border-none bg-transparent p-0', 'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2')}
        style={style}
      >
        <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
      </button>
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

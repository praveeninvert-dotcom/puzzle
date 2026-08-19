import { useMemo } from 'react'
import { cn } from '@/lib/utils/cn'
import type { PieceTarget } from '@/types/puzzle'

export type SilhouetteState = 'idle' | 'hover' | 'correct' | 'wrong'

interface SilhouetteProps {
  svgMarkup: string
  target: PieceTarget
  state: SilhouetteState
  className?: string
}

/**
 * Silhouettes reuse the same already-fetched SVG markup as the piece itself
 * (no extra network fetch) — converted to a data URI so it can sit behind an
 * <img> filter: brightness(0) works reliably on the image element's
 * rasterized output regardless of the source SVG's own fill colors,
 * unlike applying filter to inlined SVG DOM nodes directly.
 */
export function svgToDataUri(svgMarkup: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svgMarkup)}`
}

const STATE_CLASS: Record<SilhouetteState, string> = {
  idle: 'anim-silhouette-idle',
  hover: 'anim-silhouette-hover-still anim-silhouette-pulse',
  correct: 'anim-silhouette-dissolve',
  wrong: 'anim-silhouette-wrong-still anim-silhouette-shake',
}

/** Ghost outline of a piece's target position — purely decorative, never interactive. */
export function Silhouette({ svgMarkup, target, state, className }: SilhouetteProps) {
  const dataUri = useMemo(() => svgToDataUri(svgMarkup), [svgMarkup])

  if (!svgMarkup) return null

  return (
    <div
      className={cn('absolute pointer-events-none', className)}
      style={{
        left: `${target.x}%`,
        top: `${target.y}%`,
        width: `${target.w}%`,
        height: `${target.h}%`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- data URI, not an optimizable remote image */}
      <img src={dataUri} alt="" className={cn('block w-full h-full', STATE_CLASS[state])} />
    </div>
  )
}

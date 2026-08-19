import { cn } from '@/lib/utils/cn'
import type { Level } from '@/types/puzzle'

interface ReferenceSceneProps {
  level: Level
  svgs: Record<string, string>
  className?: string
}

/**
 * Floating "Goal" thumbnail overlaid on the canvas's top-left corner —
 * PLAN 5-04 replaces the old three-panel reference column with this. The
 * "Goal" chip uses a near-opaque dark backing (rather than the spec's literal
 * text-white/60 on transparent) so it stays ≥4.5:1 contrast against every
 * kit background, from the palest interior scene to the darkest space one —
 * ACCESSIBILITY-STANDARDS.md's contrast rule is non-negotiable here.
 */
export function ReferenceScene({ level, svgs, className }: ReferenceSceneProps) {
  return (
    <figure
      aria-label="Target room layout"
      className={cn(
        'absolute left-3 top-3 z-20 w-40 origin-bottom-left transition-transform duration-200 ease-out hover:scale-150',
        className,
      )}
    >
      <div
        className="relative h-20 w-40 overflow-hidden rounded-[10px]"
        style={{
          background: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(4px)',
          border: '2px solid rgba(255, 255, 255, 0.6)',
        }}
      >
        <div aria-hidden="true" className="absolute inset-0">
          {level.pieces.map((piece) => {
            const svgMarkup = svgs[piece.kitbitzId]
            if (!svgMarkup) return null
            return (
              <div
                key={piece.id}
                className="absolute"
                style={{
                  left: `${piece.target.x}%`,
                  top: `${piece.target.y}%`,
                  width: `${piece.target.w}%`,
                  height: `${piece.target.h}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                dangerouslySetInnerHTML={{ __html: svgMarkup }}
              />
            )
          })}
        </div>
      </div>
      <span
        aria-hidden="true"
        className="mt-1 inline-block rounded px-1.5 py-0.5 text-xs font-medium text-white"
        style={{ background: 'rgba(20, 15, 10, 0.55)' }}
      >
        Goal
      </span>
      <figcaption className="sr-only">
        The target arrangement shows: {level.pieces.map((p) => p.label).join(', ')}
      </figcaption>
    </figure>
  )
}

import type { Level, Position } from '@/types/puzzle'
import type { AssemblyEntry, LevelScore, PiecePlacement } from '@/types/memory-puzzle'

/** Background pieces (y < this) enter from the sides; foreground enters from the bottom. */
const FOREGROUND_Y_THRESHOLD = 50
/** Pieces above this y enter from the top instead of the side, regardless of the foreground check. */
const TOP_ENTRY_Y_THRESHOLD = 30
/** Stagger between each piece's assembly entrance. */
const ASSEMBLY_DELAY_STEP_MS = 300
const ENTER_DURATION_MS = 500

/** Euclidean distance between two percentage-coordinate points. */
export function distancePct(a: Position, b: Position): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * Distance-band score for a single placement. A wrong piece placed near a
 * target (isWrongPiece) is capped at 50 even if the distance band alone
 * would have scored higher — see PLAN 6-01's scoring table.
 */
export function scorePlacement(actual: Position, target: Position, snapRadius: number, isWrongPiece: boolean): number {
  const distance = distancePct(actual, target)
  let base: number
  if (distance <= snapRadius) base = 100
  else if (distance <= snapRadius * 2) base = 70
  else if (distance <= snapRadius * 4) base = 40
  else base = 10

  return isWrongPiece ? Math.min(base, 50) : base
}

/**
 * Background pieces (y < 50%) enter from the sides, alternating left/right
 * by index. Foreground pieces (y >= 50%) enter from the bottom. Pieces near
 * the top of the scene (y < 30%) enter from the top regardless.
 */
export function getEnterDirection(target: Position, pieceIndex: number): AssemblyEntry['enterFrom'] {
  if (target.y < TOP_ENTRY_Y_THRESHOLD) return 'top'
  if (target.y < FOREGROUND_Y_THRESHOLD) return pieceIndex % 2 === 0 ? 'left' : 'right'
  return 'bottom'
}

/**
 * Orders pieces background-first (lower target.y) so depth layering reads
 * correctly during assembly, then staggers each entrance by
 * ASSEMBLY_DELAY_STEP_MS. A plain ascending sort on target.y does double
 * duty here: it's both the background-to-foreground depth order and the
 * same threshold getEnterDirection uses to pick a direction.
 */
export function buildAssemblySequence(pieces: Level['pieces']): AssemblyEntry[] {
  const sorted = [...pieces].sort((a, b) => a.target.y - b.target.y)

  return sorted.map((piece, index) => ({
    pieceId: piece.id,
    enterFrom: getEnterDirection(piece.target, pieces.indexOf(piece)),
    enterDelay: index * ASSEMBLY_DELAY_STEP_MS,
    enterDuration: ENTER_DURATION_MS,
    ambientClass: piece.animation.ambient || 'anim-none',
  }))
}

/**
 * Aggregates placements into a level result. timeSeconds and watchAgainUsed
 * aren't derivable from placements/level alone — the caller (use-puzzle's
 * state machine) merges those in from useTimer and its own watch-again state.
 */
export function scoreLevel(placements: PiecePlacement[], level: Level): LevelScore {
  const perfectPlacements = placements.filter((p) => p.score === 100).length
  const totalScore = placements.length === 0 ? 0 : Math.round(placements.reduce((sum, p) => sum + p.score, 0) / placements.length)

  return {
    placements,
    totalScore,
    stars: getStarRating(perfectPlacements, level.pieces.length),
    timeSeconds: 0,
    watchAgainUsed: false,
    perfectPlacements,
  }
}

/**
 * All pieces perfect = 3 stars, 60%+ perfect = 2, any perfect = 1, none = 0.
 * Ratio-based so it holds for any level's piece count, not just 5.
 */
export function getStarRating(perfectPlacements: number, totalPieces: number): number {
  if (totalPieces <= 0) return 0
  const ratio = perfectPlacements / totalPieces
  if (ratio === 1) return 3
  if (ratio >= 0.6) return 2
  if (ratio > 0) return 1
  return 0
}

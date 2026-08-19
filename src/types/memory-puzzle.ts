export type PuzzlePhase =
  | 'loading'
  | 'assembling'
  | 'watching'
  | 'scattering'
  | 'placing'
  | 'scoring'
  | 'complete'
  | 'already-played'
  | 'error'

export interface PiecePlacement {
  /** Matches Level piece id */
  pieceId: string
  /** Which illustration was placed */
  kitbitzId: string
  /** Percentage coords where the player clicked */
  position: { x: number; y: number }
  /** Within snap radius of the correct target */
  isCorrect: boolean
  /** Within 4x snap radius of the correct target (in the right area) */
  isCorrectZone: boolean
  /** Correct zone but wrong kitbitzId */
  isWrongPiece: boolean
  /** 0-100 */
  score: number
}

export interface LevelScore {
  placements: PiecePlacement[]
  /** Average of piece scores, 0-100 */
  totalScore: number
  /** 0-3 */
  stars: number
  timeSeconds: number
  watchAgainUsed: boolean
  /** Count of score === 100 */
  perfectPlacements: number
}

export interface AssemblyEntry {
  pieceId: string
  enterFrom: 'bottom' | 'top' | 'left' | 'right'
  /** ms, staggered */
  enterDelay: number
  /** ms */
  enterDuration: number
  /** Existing ambient animation class or 'anim-none' */
  ambientClass: string
}

export type PieceState = 'tray' | 'dragging' | 'placed' | 'locked'

export interface PieceTarget {
  /** Percentage (0–100) of canvas width */
  x: number
  /** Percentage (0–100) of canvas height */
  y: number
  /** Percentage (0–100) of canvas width */
  w: number
  /** Percentage (0–100) of canvas height */
  h: number
}

export interface PieceAnimation {
  entrance: string
  ambient: string
}

export interface PieceConfig {
  id: string
  label: string
  kitbitzId: string
  svgUrl: string
  target: PieceTarget
  /** Percentage of canvas width — snap tolerance around target center */
  snapRadius: number
  animation: PieceAnimation
}

export interface Level {
  id: string
  kit: string
  name: string
  backgroundClass: string
  pieces: PieceConfig[]
}

export interface Position {
  x: number
  y: number
}

export interface PuzzleState {
  pieces: Record<string, PieceState>
  positions: Record<string, Position>
  lockedCount: number
  complete: boolean
}

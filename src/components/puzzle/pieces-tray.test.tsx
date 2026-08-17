import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DndContext } from '@dnd-kit/core'
import { PiecesTray } from './pieces-tray'
import { buildMockLevel, mockSVGs } from '@/test/helpers'
import type { PuzzleState } from '@/types/puzzle'

function buildState(overrides: Record<string, PuzzleState['pieces'][string]> = {}): PuzzleState {
  const level = buildMockLevel()
  const pieces: PuzzleState['pieces'] = {}
  level.pieces.forEach((piece) => {
    pieces[piece.id] = 'tray'
  })
  return {
    pieces: { ...pieces, ...overrides },
    positions: {},
    lockedCount: 0,
    complete: false,
  }
}

describe('PiecesTray', () => {
  it('renders all tray-state pieces', () => {
    const level = buildMockLevel()
    const state = buildState()

    render(
      <DndContext>
        <PiecesTray level={level} svgs={mockSVGs} state={state} onKeyboardPlace={vi.fn()} />
      </DndContext>,
    )

    level.pieces.forEach((piece) => {
      expect(screen.getByRole('button', { name: new RegExp(piece.label) })).toBeInTheDocument()
    })
  })

  it('omits locked pieces from the tray', () => {
    const level = buildMockLevel()
    const lockedPiece = level.pieces[0]!
    const remainingPiece = level.pieces[1]!
    const state = buildState({ [lockedPiece.id]: 'locked' })

    render(
      <DndContext>
        <PiecesTray level={level} svgs={mockSVGs} state={state} onKeyboardPlace={vi.fn()} />
      </DndContext>,
    )

    expect(screen.queryByRole('button', { name: new RegExp(lockedPiece.label) })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: new RegExp(remainingPiece.label) })).toBeInTheDocument()
  })

  it('has an accessible section label', () => {
    const level = buildMockLevel()
    const state = buildState()

    render(
      <DndContext>
        <PiecesTray level={level} svgs={mockSVGs} state={state} onKeyboardPlace={vi.fn()} />
      </DndContext>,
    )

    expect(screen.getByRole('region', { name: /piece tray/i })).toBeInTheDocument()
  })
})

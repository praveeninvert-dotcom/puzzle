import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DndContext } from '@dnd-kit/core'
import { PiecesTray } from './pieces-tray'
import { buildMockLevel, mockSVGs } from '@/test/helpers'

// Drag gestures themselves aren't simulable in jsdom — see TESTING-STANDARDS.md's
// philosophy (drag/touch belong to the Manual Testing Protocol). These tests
// cover rendering, filtering, and accessible labeling only.

describe('PiecesTray', () => {
  it('renders all tray pieces as draggable images', () => {
    const level = buildMockLevel()

    render(
      <DndContext>
        <PiecesTray trayPieces={level.pieces} svgs={mockSVGs} />
      </DndContext>,
    )

    level.pieces.forEach((piece) => {
      expect(screen.getByRole('img', { name: piece.label })).toBeInTheDocument()
    })
  })

  it('omits pieces not passed in trayPieces', () => {
    const level = buildMockLevel()
    const remainingPiece = level.pieces[1]!

    render(
      <DndContext>
        <PiecesTray trayPieces={[remainingPiece]} svgs={mockSVGs} />
      </DndContext>,
    )

    expect(screen.getByRole('img', { name: remainingPiece.label })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: level.pieces[0]!.label })).not.toBeInTheDocument()
  })

  it('has an accessible section label', () => {
    const level = buildMockLevel()

    render(
      <DndContext>
        <PiecesTray trayPieces={level.pieces} svgs={mockSVGs} />
      </DndContext>,
    )

    expect(screen.getByRole('region', { name: /piece tray/i })).toBeInTheDocument()
  })

  it('shows a completion message when the tray is empty', () => {
    render(
      <DndContext>
        <PiecesTray trayPieces={[]} svgs={mockSVGs} />
      </DndContext>,
    )

    expect(screen.getByText(/all pieces placed/i)).toBeInTheDocument()
  })
})

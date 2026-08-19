import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PiecesTray } from './pieces-tray'
import { buildMockLevel, mockSVGs } from '@/test/helpers'

describe('PiecesTray', () => {
  it('renders all tray pieces', () => {
    const level = buildMockLevel()

    render(
      <PiecesTray
        level={level}
        svgs={mockSVGs}
        trayPieceIds={level.pieces.map((p) => p.id)}
        selectedPieceId={null}
        onSelect={vi.fn()}
        onDeselect={vi.fn()}
      />,
    )

    level.pieces.forEach((piece) => {
      expect(screen.getByRole('button', { name: piece.label })).toBeInTheDocument()
    })
  })

  it('omits pieces not in trayPieceIds', () => {
    const level = buildMockLevel()
    const remainingPiece = level.pieces[1]!

    render(
      <PiecesTray
        level={level}
        svgs={mockSVGs}
        trayPieceIds={[remainingPiece.id]}
        selectedPieceId={null}
        onSelect={vi.fn()}
        onDeselect={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: remainingPiece.label })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: level.pieces[0]!.label })).not.toBeInTheDocument()
  })

  it('has an accessible section label', () => {
    const level = buildMockLevel()

    render(
      <PiecesTray
        level={level}
        svgs={mockSVGs}
        trayPieceIds={level.pieces.map((p) => p.id)}
        selectedPieceId={null}
        onSelect={vi.fn()}
        onDeselect={vi.fn()}
      />,
    )

    expect(screen.getByRole('region', { name: /piece tray/i })).toBeInTheDocument()
  })

  it('calls onSelect when an unselected piece is clicked', async () => {
    const level = buildMockLevel()
    const piece = level.pieces[0]!
    const onSelect = vi.fn()
    const user = userEvent.setup()

    render(
      <PiecesTray
        level={level}
        svgs={mockSVGs}
        trayPieceIds={level.pieces.map((p) => p.id)}
        selectedPieceId={null}
        onSelect={onSelect}
        onDeselect={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: piece.label }))
    expect(onSelect).toHaveBeenCalledWith(piece.id)
  })

  it('calls onDeselect when the already-selected piece is clicked again', async () => {
    const level = buildMockLevel()
    const piece = level.pieces[0]!
    const onDeselect = vi.fn()
    const user = userEvent.setup()

    render(
      <PiecesTray
        level={level}
        svgs={mockSVGs}
        trayPieceIds={level.pieces.map((p) => p.id)}
        selectedPieceId={piece.id}
        onSelect={vi.fn()}
        onDeselect={onDeselect}
      />,
    )

    await user.click(screen.getByRole('button', { name: piece.label }))
    expect(onDeselect).toHaveBeenCalledTimes(1)
  })

  it('marks the selected piece as aria-pressed', () => {
    const level = buildMockLevel()
    const piece = level.pieces[0]!

    render(
      <PiecesTray
        level={level}
        svgs={mockSVGs}
        trayPieceIds={level.pieces.map((p) => p.id)}
        selectedPieceId={piece.id}
        onSelect={vi.fn()}
        onDeselect={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: piece.label })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: level.pieces[1]!.label })).toHaveAttribute('aria-pressed', 'false')
  })

  it('keyboard Enter on a focused piece calls onSelect', async () => {
    const level = buildMockLevel()
    const piece = level.pieces[0]!
    const onSelect = vi.fn()
    const user = userEvent.setup()

    render(
      <PiecesTray
        level={level}
        svgs={mockSVGs}
        trayPieceIds={level.pieces.map((p) => p.id)}
        selectedPieceId={null}
        onSelect={onSelect}
        onDeselect={vi.fn()}
      />,
    )

    screen.getByRole('button', { name: piece.label }).focus()
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith(piece.id)
  })

  it('shows a completion message when the tray is empty', () => {
    const level = buildMockLevel()

    render(
      <PiecesTray level={level} svgs={mockSVGs} trayPieceIds={[]} selectedPieceId={null} onSelect={vi.fn()} onDeselect={vi.fn()} />,
    )

    expect(screen.getByText(/all pieces placed/i)).toBeInTheDocument()
  })
})

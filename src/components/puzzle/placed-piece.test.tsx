import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PlacedPiece } from './placed-piece'

const size = { w: 10, h: 10 }
const position = { x: 50, y: 50 }

describe('PlacedPiece', () => {
  it('renders a correctly-placed piece as a static, non-interactive image', () => {
    render(
      <PlacedPiece
        pieceId="chair"
        label="Chair"
        svgMarkup="<svg></svg>"
        size={size}
        position={position}
        phase="placing"
        animationState="settled"
        isCorrect
      />,
    )

    expect(screen.getByRole('img', { name: 'Chair — placed' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renders a settled wrong placement as a draggable image, not a static one', () => {
    render(
      <PlacedPiece
        pieceId="chair"
        label="Chair"
        svgMarkup="<svg></svg>"
        size={size}
        position={position}
        phase="placing"
        animationState="settled"
        isCorrect={false}
      />,
    )

    const misplaced = screen.getByRole('img', { name: /chair.*misplaced/i })
    expect(misplaced).toHaveAttribute('data-piece-id', 'chair')
    expect(misplaced.className).toContain('cursor-grab')
  })

  it('does not render as clickable during assembly phases', () => {
    render(
      <PlacedPiece
        pieceId="chair"
        label="Chair"
        svgMarkup="<svg></svg>"
        size={size}
        position={position}
        phase="assembling"
        enterClass="anim-enter-from-bottom"
      />,
    )

    expect(screen.getByRole('img', { name: 'Chair — placed' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

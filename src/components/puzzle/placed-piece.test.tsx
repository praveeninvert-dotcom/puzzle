import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

  it('renders a settled wrong placement as a clickable, keyboard-reachable button', async () => {
    const onReselect = vi.fn()
    const user = userEvent.setup()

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
        onReselect={onReselect}
      />,
    )

    const button = screen.getByRole('button', { name: /chair/i })
    await user.click(button)
    expect(onReselect).toHaveBeenCalledWith('chair')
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

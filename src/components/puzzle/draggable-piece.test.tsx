import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DndContext } from '@dnd-kit/core'
import { DraggablePiece } from './draggable-piece'
import { buildMockLevel, mockSVGs } from '@/test/helpers'

describe('DraggablePiece', () => {
  it('keyboard Enter calls onKeyboardPlace', async () => {
    const user = userEvent.setup()
    const piece = buildMockLevel().pieces[0]!
    const onKeyboardPlace = vi.fn()

    render(
      <DndContext>
        <DraggablePiece
          piece={piece}
          svgMarkup={mockSVGs[piece.kitbitzId]!}
          state="tray"
          onKeyboardPlace={onKeyboardPlace}
        />
      </DndContext>,
    )

    const button = screen.getByRole('button', { name: new RegExp(piece.label) })
    button.focus()
    await user.keyboard('{Enter}')

    expect(onKeyboardPlace).toHaveBeenCalledWith(piece.id)
  })

  it('keyboard Space also calls onKeyboardPlace', async () => {
    const user = userEvent.setup()
    const piece = buildMockLevel().pieces[0]!
    const onKeyboardPlace = vi.fn()

    render(
      <DndContext>
        <DraggablePiece
          piece={piece}
          svgMarkup={mockSVGs[piece.kitbitzId]!}
          state="tray"
          onKeyboardPlace={onKeyboardPlace}
        />
      </DndContext>,
    )

    screen.getByRole('button', { name: new RegExp(piece.label) }).focus()
    await user.keyboard(' ')

    expect(onKeyboardPlace).toHaveBeenCalledWith(piece.id)
  })

  it('locked pieces are aria-disabled and ignore Enter', () => {
    const piece = buildMockLevel().pieces[0]!
    const onKeyboardPlace = vi.fn()

    render(
      <DndContext>
        <DraggablePiece
          piece={piece}
          svgMarkup={mockSVGs[piece.kitbitzId]!}
          state="locked"
          onKeyboardPlace={onKeyboardPlace}
        />
      </DndContext>,
    )

    const button = screen.getByRole('button', { name: new RegExp(piece.label), hidden: true })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toBeDisabled()
    expect(onKeyboardPlace).not.toHaveBeenCalled()
  })
})

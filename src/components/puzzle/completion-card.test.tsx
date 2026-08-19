import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CompletionCard } from './completion-card'
import { buildMockLevel } from '@/test/helpers'
import type { LevelScore } from '@/types/memory-puzzle'

const captureSceneImageMock = vi.fn()
vi.mock('@/lib/share', () => ({
  encodePuzzleURL: vi.fn((date: string) => `https://kitbitz-puzzle.vercel.app/?puzzle=${date}`),
  captureSceneImage: (...args: unknown[]) => captureSceneImageMock(...args),
}))

const level = buildMockLevel()

function buildLevelScore(overrides: Partial<LevelScore> = {}): LevelScore {
  return {
    placements: [],
    totalScore: 85,
    stars: 2,
    timeSeconds: 42,
    watchAgainUsed: false,
    perfectPlacements: 1,
    ...overrides,
  }
}

const defaultProps = {
  elapsed: 1000,
  level,
  streak: 0,
  onReset: vi.fn(),
}

describe('CompletionCard', () => {
  beforeEach(() => {
    captureSceneImageMock.mockReset()
  })

  it('renders the elapsed time formatted as M:SS', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    render(<CompletionCard {...defaultProps} elapsed={75000} onReset={vi.fn()} />)
    expect(screen.getByText('1:15')).toBeInTheDocument()
  })

  it('calls onReset when the reset button is clicked', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    const onReset = vi.fn()
    const user = userEvent.setup()
    render(<CompletionCard {...defaultProps} onReset={onReset} />)

    await user.click(screen.getByRole('button', { name: /play again/i }))
    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('calls onReset when Escape is pressed', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    const onReset = vi.fn()
    const user = userEvent.setup()
    render(<CompletionCard {...defaultProps} onReset={onReset} />)

    await user.keyboard('{Escape}')
    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('writes a share-text block including the score line and puzzle URL to the clipboard', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    const user = userEvent.setup()
    // userEvent.setup() installs its own Clipboard stub on navigator.clipboard;
    // spy on it post-setup rather than pre-defining the property, which it clobbers.
    const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText')
    render(<CompletionCard {...defaultProps} streak={3} levelScore={buildLevelScore()} onReset={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /copy link/i }))
    expect(writeTextSpy).toHaveBeenCalledTimes(1)
    const text = writeTextSpy.mock.calls[0]![0] as string
    expect(text).toContain(`Kitbitz Puzzle — ${level.name}`)
    expect(text).toContain('85/100')
    expect(text).toContain('3🔥')
    expect(text).toContain('Play today\'s: https://kitbitz-puzzle.vercel.app/?puzzle=')
    await waitFor(() => expect(screen.getByRole('button', { name: /copied!/i })).toBeInTheDocument())
  })

  it('shares a growing-seedling emoji instead of stars at 0 stars', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    const user = userEvent.setup()
    const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText')
    render(<CompletionCard {...defaultProps} levelScore={buildLevelScore({ stars: 0 })} onReset={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /copy link/i }))
    const text = writeTextSpy.mock.calls[0]![0] as string
    expect(text).toContain('🌱')
    expect(text).not.toContain('⭐')
  })

  it('hides the PNG download button when captureSceneImage returns null', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    render(<CompletionCard {...defaultProps} onReset={vi.fn()} />)

    await waitFor(() => expect(captureSceneImageMock).toHaveBeenCalledWith('puzzle-canvas'))
    expect(screen.queryByRole('button', { name: /download png/i })).not.toBeInTheDocument()
  })

  it('shows the PNG download button when captureSceneImage succeeds', async () => {
    captureSceneImageMock.mockResolvedValue('data:image/png;base64,abc123')
    render(<CompletionCard {...defaultProps} onReset={vi.fn()} />)

    await waitFor(() => expect(screen.getByRole('button', { name: /download png/i })).toBeInTheDocument())
  })

  it('shows streak badge when streak > 0', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    render(<CompletionCard {...defaultProps} streak={3} onReset={vi.fn()} />)
    expect(screen.getByText('🔥 3-day streak')).toBeInTheDocument()
  })

  it('does not show streak badge when streak is 0', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    render(<CompletionCard {...defaultProps} streak={0} onReset={vi.fn()} />)
    expect(screen.queryByText(/day streak/i)).not.toBeInTheDocument()
  })

  it('renders stars, score, and the perfect-placement breakdown when a levelScore is given', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    render(<CompletionCard {...defaultProps} levelScore={buildLevelScore({ stars: 2, totalScore: 85, perfectPlacements: 1 })} onReset={vi.fn()} />)

    expect(screen.getByText('★★☆')).toBeInTheDocument()
    expect(screen.getByText('85/100')).toBeInTheDocument()
    expect(screen.getByText(`1 of ${level.pieces.length} pieces in perfect position`)).toBeInTheDocument()
  })

  it('shows a "Used replay" badge when watchAgainUsed is true', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    render(<CompletionCard {...defaultProps} levelScore={buildLevelScore({ watchAgainUsed: true })} onReset={vi.fn()} />)
    expect(screen.getByText('Used replay')).toBeInTheDocument()
  })

  it('does not show star/score section when levelScore is null', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    render(<CompletionCard {...defaultProps} levelScore={null} onReset={vi.fn()} />)
    expect(screen.queryByText(/100$/)).not.toBeInTheDocument()
  })
})

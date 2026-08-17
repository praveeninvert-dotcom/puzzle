import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CompletionCard } from './completion-card'
import { buildMockLevel } from '@/test/helpers'

const captureSceneImageMock = vi.fn()
vi.mock('@/lib/share', () => ({
  encodePuzzleURL: vi.fn((date: string) => `https://kitbitz-puzzle.vercel.app/?puzzle=${date}`),
  captureSceneImage: (...args: unknown[]) => captureSceneImageMock(...args),
}))

const level = buildMockLevel()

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

  it('writes the share URL to the clipboard on copy click', async () => {
    captureSceneImageMock.mockResolvedValue(null)
    const user = userEvent.setup()
    // userEvent.setup() installs its own Clipboard stub on navigator.clipboard;
    // spy on it post-setup rather than pre-defining the property, which it clobbers.
    const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText')
    render(<CompletionCard {...defaultProps} onReset={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /copy link/i }))
    expect(writeTextSpy).toHaveBeenCalledTimes(1)
    expect(writeTextSpy).toHaveBeenCalledWith(expect.stringContaining('/?puzzle='))
    expect(writeTextSpy).toHaveBeenCalledWith(expect.stringContaining(`name=${encodeURIComponent(level.name)}`))
    await waitFor(() => expect(screen.getByRole('button', { name: /copied!/i })).toBeInTheDocument())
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
})

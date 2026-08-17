import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const toPngMock = vi.fn()
vi.mock('html-to-image', () => ({
  toPng: (...args: unknown[]) => toPngMock(...args),
}))

describe('encodePuzzleURL', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('produces correct URL format using NEXT_PUBLIC_APP_URL when set', async () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://kitbitz-puzzle.vercel.app')
    const { encodePuzzleURL } = await import('./share')
    expect(encodePuzzleURL('2026-08-17')).toBe('https://kitbitz-puzzle.vercel.app/?puzzle=2026-08-17')
  })

  it('falls back to window.location.origin when NEXT_PUBLIC_APP_URL is unset', async () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', undefined)
    const { encodePuzzleURL } = await import('./share')
    expect(encodePuzzleURL('2026-08-17')).toBe(`${window.location.origin}/?puzzle=2026-08-17`)
  })
})

describe('captureSceneImage', () => {
  beforeEach(() => {
    toPngMock.mockReset()
    document.body.innerHTML = ''
  })

  it('returns null without throwing when the element is missing', async () => {
    const { captureSceneImage } = await import('./share')
    await expect(captureSceneImage('does-not-exist')).resolves.toBeNull()
    expect(toPngMock).not.toHaveBeenCalled()
  })

  it('returns null without throwing when toPng rejects', async () => {
    const el = document.createElement('div')
    el.id = 'puzzle-canvas'
    document.body.appendChild(el)
    toPngMock.mockRejectedValueOnce(new Error('cross-origin taint'))

    const { captureSceneImage } = await import('./share')
    await expect(captureSceneImage('puzzle-canvas')).resolves.toBeNull()
  })

  it('returns the data URL on success', async () => {
    const el = document.createElement('div')
    el.id = 'puzzle-canvas'
    document.body.appendChild(el)
    toPngMock.mockResolvedValueOnce('data:image/png;base64,abc123')

    const { captureSceneImage } = await import('./share')
    await expect(captureSceneImage('puzzle-canvas')).resolves.toBe('data:image/png;base64,abc123')
  })
})

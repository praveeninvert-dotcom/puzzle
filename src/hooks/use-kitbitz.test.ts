import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useKitbitz } from './use-kitbitz'
import { buildMockLevel, mockSVGs } from '@/test/helpers'
import * as kitbitz from '@/lib/kitbitz'

describe('useKitbitz', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.restoreAllMocks()
  })

  it('fetches and returns SVGs on cache miss', async () => {
    vi.spyOn(kitbitz, 'getSVGMarkup').mockResolvedValue(mockSVGs)
    const level = buildMockLevel()

    const { result } = renderHook(() => useKitbitz(level))
    expect(result.current.isLoading).toBe(true)

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.svgs).toEqual(mockSVGs)
    expect(result.current.error).toBeNull()
    expect(kitbitz.getSVGMarkup).toHaveBeenCalledTimes(1)
  })

  it('reads from sessionStorage cache on hit, skipping the MCP call', async () => {
    const level = buildMockLevel()
    level.pieces.forEach((piece) => {
      sessionStorage.setItem(`svg:${piece.kitbitzId}`, mockSVGs[piece.kitbitzId]!)
    })
    const getSVGMarkupSpy = vi.spyOn(kitbitz, 'getSVGMarkup')

    const { result } = renderHook(() => useKitbitz(level))

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.svgs).toEqual(mockSVGs)
    expect(getSVGMarkupSpy).not.toHaveBeenCalled()
  })

  it('sets an error string instead of throwing when the MCP call fails', async () => {
    vi.spyOn(kitbitz, 'getSVGMarkup').mockRejectedValue(new Error('network down'))
    const level = buildMockLevel()

    const { result } = renderHook(() => useKitbitz(level))

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.error).toBe('network down')
    expect(result.current.svgs).toEqual({})
  })

  it('retry clears the error and re-fetches', async () => {
    const getSVGMarkupSpy = vi
      .spyOn(kitbitz, 'getSVGMarkup')
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce(mockSVGs)
    const level = buildMockLevel()

    const { result } = renderHook(() => useKitbitz(level))
    await waitFor(() => expect(result.current.error).toBe('network down'))

    act(() => result.current.retry())
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.error).toBeNull()
    expect(result.current.svgs).toEqual(mockSVGs)
    expect(getSVGMarkupSpy).toHaveBeenCalledTimes(2)
  })
})

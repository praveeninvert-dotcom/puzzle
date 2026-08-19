import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useKitbitz, CITY_PAVEMENT_ASSET_ID } from './use-kitbitz'
import { buildMockLevel, mockSVGs } from '@/test/helpers'
import { CITY_BACKDROP_POOL } from '@/lib/city-backdrop'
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

  it('batches the city-kit street pavement tile into the same asset pack call', async () => {
    const level = { ...buildMockLevel(), kit: 'city-kit' }
    const pavementSvg = '<svg width="100%" height="100%"><rect fill="#999" width="100" height="100"/></svg>'
    const getSVGMarkupSpy = vi
      .spyOn(kitbitz, 'getSVGMarkup')
      .mockResolvedValue({ ...mockSVGs, [CITY_PAVEMENT_ASSET_ID]: pavementSvg })

    const { result } = renderHook(() => useKitbitz(level))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(getSVGMarkupSpy).toHaveBeenCalledWith(expect.arrayContaining([CITY_PAVEMENT_ASSET_ID]))
    expect(result.current.svgs[CITY_PAVEMENT_ASSET_ID]).toBe(pavementSvg)
  })

  it('does not request the pavement tile for non-city-kit levels', async () => {
    const level = buildMockLevel()
    const getSVGMarkupSpy = vi.spyOn(kitbitz, 'getSVGMarkup').mockResolvedValue(mockSVGs)

    const { result } = renderHook(() => useKitbitz(level))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(getSVGMarkupSpy).toHaveBeenCalledWith(expect.not.arrayContaining([CITY_PAVEMENT_ASSET_ID]))
  })

  it('returns backdropSvgUrls for city-kit levels without an extra MCP call', async () => {
    const level = { ...buildMockLevel(), kit: 'city-kit' }
    const getSVGMarkupSpy = vi.spyOn(kitbitz, 'getSVGMarkup').mockResolvedValue(mockSVGs)

    const { result } = renderHook(() => useKitbitz(level))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    // Mock level's piece kitbitzIds don't collide with the backdrop pool, so the full pool is returned.
    expect(result.current.backdropSvgUrls.size).toBe(CITY_BACKDROP_POOL.length)
    expect(result.current.backdropSvgUrls.get(CITY_BACKDROP_POOL[0]!.kitbitzId)).toBe(CITY_BACKDROP_POOL[0]!.sourceUrl)
    expect(getSVGMarkupSpy).toHaveBeenCalledTimes(1)
  })

  it('returns an empty backdropSvgUrls map for non-city-kit levels', async () => {
    const level = buildMockLevel()
    vi.spyOn(kitbitz, 'getSVGMarkup').mockResolvedValue(mockSVGs)

    const { result } = renderHook(() => useKitbitz(level))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.backdropSvgUrls.size).toBe(0)
  })
})

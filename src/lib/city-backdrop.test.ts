import { describe, it, expect } from 'vitest'
import { CITY_BACKDROP_POOL, selectBackdropBuildings } from './city-backdrop'

describe('selectBackdropBuildings', () => {
  it('returns the full pool when no piece ids collide', () => {
    const result = selectBackdropBuildings(['interior-kit:ChairTest@2x'])
    expect(result).toHaveLength(CITY_BACKDROP_POOL.length)
  })

  it('excludes buildings that are used as puzzle pieces in the current level', () => {
    const conflictingId = CITY_BACKDROP_POOL[0]!.kitbitzId
    const result = selectBackdropBuildings([conflictingId, 'city-kit:Building 04@2x'])
    expect(result.find((b) => b.kitbitzId === conflictingId)).toBeUndefined()
    expect(result).toHaveLength(CITY_BACKDROP_POOL.length - 1)
  })

  it('never returns duplicate kitbitzIds', () => {
    const ids = selectBackdropBuildings([]).map((b) => b.kitbitzId)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

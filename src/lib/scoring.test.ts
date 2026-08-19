import { describe, expect, it } from 'vitest'
import { buildAssemblySequence, distancePct, getEnterDirection, getStarRating, scoreLevel, scorePlacement } from './scoring'
import { buildMockLevel } from '@/test/helpers'
import type { PiecePlacement } from '@/types/memory-puzzle'
import type { Level } from '@/types/puzzle'

describe('distancePct', () => {
  it('computes Euclidean distance between two points', () => {
    expect(distancePct({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5)
  })

  it('returns 0 for identical points', () => {
    expect(distancePct({ x: 50, y: 50 }, { x: 50, y: 50 })).toBe(0)
  })
})

describe('scorePlacement', () => {
  const target = { x: 50, y: 50 }
  const snapRadius = 5

  it('scores 100 within snap radius', () => {
    expect(scorePlacement({ x: 52, y: 50 }, target, snapRadius, false)).toBe(100)
  })

  it('scores 70 within 2x snap radius', () => {
    expect(scorePlacement({ x: 59, y: 50 }, target, snapRadius, false)).toBe(70)
  })

  it('scores 40 within 4x snap radius', () => {
    expect(scorePlacement({ x: 69, y: 50 }, target, snapRadius, false)).toBe(40)
  })

  it('scores 10 beyond 4x snap radius', () => {
    expect(scorePlacement({ x: 100, y: 50 }, target, snapRadius, false)).toBe(10)
  })

  it('caps a wrong piece at 50 even when the distance band alone scores higher', () => {
    expect(scorePlacement({ x: 52, y: 50 }, target, snapRadius, true)).toBe(50)
    expect(scorePlacement({ x: 59, y: 50 }, target, snapRadius, true)).toBe(50)
  })

  it('does not raise a wrong piece score above its distance band', () => {
    expect(scorePlacement({ x: 69, y: 50 }, target, snapRadius, true)).toBe(40)
    expect(scorePlacement({ x: 100, y: 50 }, target, snapRadius, true)).toBe(10)
  })
})

describe('getEnterDirection', () => {
  it('enters from the top when target.y < 30', () => {
    expect(getEnterDirection({ x: 50, y: 20 }, 0)).toBe('top')
  })

  it('enters from the side when target.y is between 30 and 50', () => {
    expect(getEnterDirection({ x: 50, y: 40 }, 0)).toBe('left')
    expect(getEnterDirection({ x: 50, y: 40 }, 1)).toBe('right')
  })

  it('enters from the bottom when target.y >= 50', () => {
    expect(getEnterDirection({ x: 50, y: 70 }, 0)).toBe('bottom')
  })
})

describe('buildAssemblySequence', () => {
  function buildLevel(): Level {
    const level = buildMockLevel()
    return {
      ...level,
      pieces: [
        { ...level.pieces[0]!, id: 'top-piece', target: { x: 50, y: 10, w: 10, h: 10 } },
        { ...level.pieces[0]!, id: 'foreground-piece', target: { x: 50, y: 80, w: 10, h: 10 } },
        { ...level.pieces[0]!, id: 'side-piece', target: { x: 50, y: 40, w: 10, h: 10 } },
      ],
    }
  }

  it('orders background pieces before foreground pieces', () => {
    const sequence = buildAssemblySequence(buildLevel().pieces)
    expect(sequence.map((entry) => entry.pieceId)).toEqual(['top-piece', 'side-piece', 'foreground-piece'])
  })

  it('spaces delays by 300ms starting at 0, ascending', () => {
    const sequence = buildAssemblySequence(buildLevel().pieces)
    expect(sequence.map((entry) => entry.enterDelay)).toEqual([0, 300, 600])
  })

  it('gives no two pieces the same delay', () => {
    const sequence = buildAssemblySequence(buildLevel().pieces)
    const delays = sequence.map((entry) => entry.enterDelay)
    expect(new Set(delays).size).toBe(delays.length)
  })

  it('assigns each entry the correct enter direction', () => {
    const sequence = buildAssemblySequence(buildLevel().pieces)
    const byId = Object.fromEntries(sequence.map((entry) => [entry.pieceId, entry.enterFrom]))
    expect(byId['top-piece']).toBe('top')
    expect(byId['side-piece']).toBe('left')
    expect(byId['foreground-piece']).toBe('bottom')
  })

  it('falls back to anim-none when a piece has no ambient animation', () => {
    const level = buildLevel()
    level.pieces[0]!.animation.ambient = ''
    const sequence = buildAssemblySequence(level.pieces)
    expect(sequence.find((entry) => entry.pieceId === 'top-piece')?.ambientClass).toBe('anim-none')
  })
})

describe('scoreLevel', () => {
  it('averages placement scores and counts perfect placements', () => {
    const level = buildMockLevel()
    const placements: PiecePlacement[] = [
      { pieceId: 'chair', kitbitzId: 'interior-kit:chair-test', position: { x: 50, y: 50 }, isCorrect: true, isCorrectZone: true, isWrongPiece: false, score: 100 },
      { pieceId: 'table', kitbitzId: 'interior-kit:table-test', position: { x: 0, y: 0 }, isCorrect: false, isCorrectZone: false, isWrongPiece: false, score: 10 },
    ]

    const result = scoreLevel(placements, level)

    expect(result.totalScore).toBe(55)
    expect(result.perfectPlacements).toBe(1)
    expect(result.stars).toBe(1)
    expect(result.placements).toBe(placements)
  })

  it('returns 0 total score for an empty placement list', () => {
    const level = buildMockLevel()
    const result = scoreLevel([], level)
    expect(result.totalScore).toBe(0)
    expect(result.perfectPlacements).toBe(0)
    expect(result.stars).toBe(0)
  })
})

describe('getStarRating', () => {
  it('gives 3 stars for a perfect run', () => {
    expect(getStarRating(5, 5)).toBe(3)
  })

  it('gives 2 stars for 3 or 4 of 5 perfect', () => {
    expect(getStarRating(3, 5)).toBe(2)
    expect(getStarRating(4, 5)).toBe(2)
  })

  it('gives 1 star for 1 or 2 of 5 perfect', () => {
    expect(getStarRating(1, 5)).toBe(1)
    expect(getStarRating(2, 5)).toBe(1)
  })

  it('gives 0 stars for none perfect', () => {
    expect(getStarRating(0, 5)).toBe(0)
  })
})

import { describe, it, expect } from 'vitest'
import { normalizeSVG } from './svg-normalize'

describe('normalizeSVG', () => {
  it('strips <script> tags', () => {
    expect(normalizeSVG('<svg><script>alert(1)</script><rect /></svg>')).not.toContain('<script>')
  })

  it('strips inline event handlers', () => {
    const result = normalizeSVG('<svg><rect onclick="alert(1)" /></svg>')
    expect(result).not.toContain('onclick')
  })

  it('strips javascript: protocol references', () => {
    const result = normalizeSVG('<svg><a href="javascript:alert(1)"><rect /></a></svg>')
    expect(result).not.toContain('javascript:')
  })

  it('enforces width and height 100%', () => {
    const result = normalizeSVG('<svg width="200" height="100"><rect /></svg>')
    expect(result).toContain('width="100%"')
    expect(result).toContain('height="100%"')
  })

  it('adds width and height 100% when attributes are missing', () => {
    const result = normalizeSVG('<svg viewBox="0 0 100 100"><rect /></svg>')
    expect(result).toContain('width="100%"')
    expect(result).toContain('height="100%"')
  })

  it('returns valid SVG if input is malformed', () => {
    expect(normalizeSVG('not svg at all')).toContain('<svg')
  })

  it('preserves real Kitbitz-shaped markup end to end', () => {
    const raw =
      '<svg width="263" height="398" viewBox="0 0 263 398" fill="none" xmlns="http://www.w3.org/2000/svg"><rect y="221" width="263" height="177" rx="16" fill="black" /></svg>'
    const result = normalizeSVG(raw)
    expect(result).toContain('width="100%"')
    expect(result).toContain('height="100%"')
    expect(result).toContain('viewBox="0 0 263 398"')
  })
})

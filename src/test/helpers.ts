import type { Level } from '@/types/puzzle'

export function buildMockLevel(): Level {
  return {
    id: 'test-level-01',
    kit: 'interior-kit',
    name: 'Test Room',
    backgroundClass: 'bg-[#e8ddd2]',
    pieces: [
      {
        id: 'chair',
        label: 'Chair',
        kitbitzId: 'interior-kit:chair-test',
        svgUrl: '',
        target: { x: 50, y: 50, w: 10, h: 15 },
        snapRadius: 5,
        animation: { entrance: 'anim-bounce-in', ambient: 'anim-breathe' },
      },
      {
        id: 'table',
        label: 'Table',
        kitbitzId: 'interior-kit:table-test',
        svgUrl: '',
        target: { x: 20, y: 30, w: 12, h: 10 },
        snapRadius: 5,
        animation: { entrance: 'anim-settle', ambient: 'anim-none' },
      },
    ],
  }
}

export const mockSVGs: Record<string, string> = {
  'interior-kit:chair-test': '<svg width="100%" height="100%"><rect fill="#ccc" width="100" height="100"/></svg>',
  'interior-kit:table-test': '<svg width="100%" height="100%"><rect fill="#aaa" width="100" height="100"/></svg>',
}

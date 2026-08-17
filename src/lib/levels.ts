import type { Level } from '@/types/puzzle'

/** Reference UTC date for level index 0. Never changes once levels ship. */
export const LEVELS_EPOCH = '2026-01-01T00:00:00Z'

export const SNAP_RADIUS_DEFAULT = 6

export function getUTCDateString(date: Date = new Date()): string {
  const isoDate = date.toISOString().split('T')[0]
  if (!isoDate) {
    throw new Error('Failed to derive UTC date string')
  }
  return isoDate
}

/**
 * Level design workflow (see CLAUDE.md / ARCHITECTURE-STANDARDS.md):
 * curate_scene + prepare_asset_pack against the live Kitbitz MCP
 * (https://kitbitz.art/api/mcp), then hand-place percentage targets.
 *
 * Real catalog kit slugs are `[name]-kit` (e.g. `interior-kit`), and asset
 * IDs are `[kit]:[AssetName]@2x` — this differs from the placeholder
 * `interior-armchair-purple` style shown in some docs; verified live on
 * 2026-08-17 via tools/call search_illustrations / get_illustration.
 */
const INTERIOR_LIVING_01: Level = {
  id: 'interior-living-01',
  kit: 'interior-kit',
  name: 'Cozy Reading Corner',
  backgroundClass: 'bg-[#eee1cd]',
  pieces: [
    {
      id: 'rug',
      label: 'Rug',
      kitbitzId: 'interior-kit:BigRug-Textile-V-XL-Green400@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/BigRug-Textile-V-XL-Green400.svg',
      target: { x: 50, y: 72, w: 20, h: 51 },
      snapRadius: SNAP_RADIUS_DEFAULT,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
    {
      id: 'armchair',
      label: 'Armchair',
      kitbitzId: 'interior-kit:ArmchairFront-Textile-V-M-Teal500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/ArmchairFront-Textile-V-M-Teal500.svg',
      target: { x: 25, y: 68, w: 15, h: 45 },
      snapRadius: SNAP_RADIUS_DEFAULT,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-breathe' },
    },
    {
      id: 'coffee-table',
      label: 'Coffee Table',
      kitbitzId: 'interior-kit:CoffeeTable-Wood-H-M-Brown600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/CoffeeTable-Wood-H-M-Brown600.svg',
      target: { x: 50, y: 80, w: 18, h: 24 },
      snapRadius: SNAP_RADIUS_DEFAULT,
      animation: { entrance: 'anim-settle', ambient: 'anim-none' },
    },
    {
      id: 'bear-lamp',
      label: 'Bear Lamp',
      kitbitzId: 'interior-kit:BearLamp-Plastic-V-S-Yellow600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/BearLamp-Plastic-V-S-Yellow600.svg',
      target: { x: 72, y: 58, w: 9, h: 17 },
      snapRadius: SNAP_RADIUS_DEFAULT,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'bonsai',
      label: 'Bonsai Tree',
      kitbitzId: 'interior-kit:Bonzai1-OrganicCeramic-V-M-Green600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/Bonzai1-OrganicCeramic-V-M-Green600.svg',
      target: { x: 85, y: 72, w: 8, h: 23 },
      snapRadius: SNAP_RADIUS_DEFAULT,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-sway' },
    },
  ],
}

export const LEVELS: Level[] = [INTERIOR_LIVING_01]

/**
 * Pure UTC-day-bucketed index, independent of LEVELS.length so the rotation
 * math is unit-testable before the full 14-level roster exists (Phase 2).
 * LEVELS_EPOCH is UTC-midnight-aligned, so flooring (now - epoch) / msPerDay
 * buckets any instant by its UTC calendar date, not local calendar date.
 */
export function computeLevelIndex(date: Date, levelCount: number, epoch: string = LEVELS_EPOCH): number {
  const epochMs = new Date(epoch).getTime()
  const msPerDay = 24 * 60 * 60 * 1000
  const daysSinceEpoch = Math.floor((date.getTime() - epochMs) / msPerDay)
  return ((daysSinceEpoch % levelCount) + levelCount) % levelCount
}

export function getTodaysLevel(date: Date = new Date()): Level {
  const index = computeLevelIndex(date, LEVELS.length)
  const level = LEVELS[index]
  if (!level) {
    throw new Error(`No level configured at index ${index}`)
  }
  return level
}

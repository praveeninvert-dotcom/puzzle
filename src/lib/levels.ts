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

const INTERIOR_KITCHEN_01: Level = {
  id: 'interior-kitchen-01',
  kit: 'interior-kit',
  name: 'Sunlit Kitchen Nook',
  backgroundClass: 'bg-[#f2e3c6]',
  pieces: [
    {
      id: 'rug',
      label: 'Rug',
      kitbitzId: 'interior-kit:BigRugCircles-Textile-V-XL-Teal400@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/BigRugCircles-Textile-V-XL-Teal400.svg',
      target: { x: 50, y: 73, w: 20, h: 51.0 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
    {
      id: 'table',
      label: 'Kitchen Table',
      kitbitzId: 'interior-kit:CoffeeTable-Wood-H-M-Yellow600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/CoffeeTable-Wood-H-M-Yellow600.svg',
      target: { x: 50, y: 74, w: 16, h: 21.3 },
      snapRadius: 5,
      animation: { entrance: 'anim-settle', ambient: 'anim-none' },
    },
    {
      id: 'fridge',
      label: 'Refrigerator',
      kitbitzId: 'interior-kit:FridgeFront-Metal-V-M-Slate200@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/FridgeFront-Metal-V-M-Slate200.svg',
      target: { x: 15, y: 55, w: 10, h: 47.4 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-none' },
    },
    {
      id: 'stool',
      label: 'Stool',
      kitbitzId: 'interior-kit:StoolRound-Textile-V-S-Blue800@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/StoolRound-Textile-V-S-Blue800.svg',
      target: { x: 68, y: 76, w: 8, h: 19.9 },
      snapRadius: 5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-none' },
    },
    {
      id: 'pendant-lamp',
      label: 'Pendant Lamp',
      kitbitzId: 'interior-kit:Hanglamp teal@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/Hanglamp%20teal.svg',
      target: { x: 50, y: 22, w: 7, h: 34.9 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'plant',
      label: 'Potted Plant',
      kitbitzId: 'interior-kit:OrganicCeramic-V-M-Grass600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/OrganicCeramic-V-M-Grass600.svg',
      target: { x: 85, y: 68, w: 9, h: 20.5 },
      snapRadius: 5,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-sway' },
    },
  ],
}

const INTERIOR_BEDROOM_01: Level = {
  id: 'interior-bedroom-01',
  kit: 'interior-kit',
  name: 'Starlight Bedroom',
  backgroundClass: 'bg-[#e3ddef]',
  pieces: [
    {
      id: 'bed',
      label: 'Bed',
      kitbitzId: 'interior-kit:DoubleBedRoundPillow-Textile-V-M-Purple600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/DoubleBedRoundPillow-Textile-V-M-Purple600.svg',
      target: { x: 38, y: 70, w: 26, h: 53.9 },
      snapRadius: 6,
      animation: { entrance: 'anim-settle', ambient: 'anim-none' },
    },
    {
      id: 'nightstand',
      label: 'Nightstand',
      kitbitzId: 'interior-kit:RoundNightTable-Laminate-V-S-Slate@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/RoundNightTable-Laminate-V-S-Slate.svg',
      target: { x: 64, y: 68, w: 10, h: 26.5 },
      snapRadius: 5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
    {
      id: 'table-lamp',
      label: 'Table Lamp',
      kitbitzId: 'interior-kit:Lamp Table@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/Lamp%20Table.svg',
      target: { x: 64, y: 50, w: 6, h: 20.1 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'rug',
      label: 'Rug',
      kitbitzId: 'interior-kit:BigRug-Textile-V-XL-Brown200@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/BigRug-Textile-V-XL-Brown200.svg',
      target: { x: 38, y: 73, w: 20, h: 50.7 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
    {
      id: 'plant',
      label: 'Potted Fern',
      kitbitzId: 'interior-kit:OrganicCeramic-V-L-Stone300@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/OrganicCeramic-V-L-Stone300.svg',
      target: { x: 88, y: 68, w: 9, h: 19.1 },
      snapRadius: 5,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-sway' },
    },
    {
      id: 'bookshelf',
      label: 'Bookshelf',
      kitbitzId: 'interior-kit:Bookshelf-Wood-V-S-Brown600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/Bookshelf-Wood-V-S-Brown600.svg',
      target: { x: 12, y: 62, w: 12, h: 24.3 },
      snapRadius: 5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-none' },
    },
  ],
}

const INTERIOR_OFFICE_01: Level = {
  id: 'interior-office-01',
  kit: 'interior-kit',
  name: 'Quiet Home Office',
  backgroundClass: 'bg-[#ebe3d3]',
  pieces: [
    {
      id: 'desk',
      label: 'Desk',
      kitbitzId: 'interior-kit:SquaredTable-Wood-V-M-Stone100@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/SquaredTable-Wood-V-M-Stone100.svg',
      target: { x: 45, y: 70, w: 15, h: 36.7 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-settle', ambient: 'anim-none' },
    },
    {
      id: 'office-chair',
      label: 'Office Chair',
      kitbitzId: 'interior-kit:DeskChairFront-Textile-V-M-Slate500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/DeskChairFront-Textile-V-M-Slate500.svg',
      target: { x: 45, y: 81, w: 10, h: 36.3 },
      snapRadius: 5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-none' },
    },
    {
      id: 'bookshelf',
      label: 'Bookshelf',
      kitbitzId: 'interior-kit:Bookshelf-Wood-V-M-Brown600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/Bookshelf-Wood-V-M-Brown600.svg',
      target: { x: 15, y: 58, w: 13, h: 32.1 },
      snapRadius: 5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
    {
      id: 'desk-lamp',
      label: 'Desk Lamp',
      kitbitzId: 'interior-kit:LampTable-Plastic-V-S-Orange500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/LampTable-Plastic-V-S-Orange500.svg',
      target: { x: 60, y: 60, w: 6, h: 22.6 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'plant',
      label: 'Potted Succulent',
      kitbitzId: 'interior-kit:OrganicCeramic-V-M-Pink500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/OrganicCeramic-V-M-Pink500.svg',
      target: { x: 85, y: 74, w: 6, h: 20.8 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-sway' },
    },
    {
      id: 'rug',
      label: 'Rug',
      kitbitzId: 'interior-kit:RounRug-Textile-H-M-Blue500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/RounRug-Textile-H-M-Blue500.svg',
      target: { x: 45, y: 87, w: 18, h: 24.4 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
  ],
}

const INTERIOR_SUNROOM_01: Level = {
  id: 'interior-sunroom-01',
  kit: 'interior-kit',
  name: 'Plant-Filled Sunroom',
  backgroundClass: 'bg-[#e6efdb]',
  pieces: [
    {
      id: 'armchair',
      label: 'Armchair',
      kitbitzId: 'interior-kit:ArmchairRightTextile-V-M-Slate800@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/ArmchairRightTextile-V-M-Slate800.svg',
      target: { x: 30, y: 72, w: 15, h: 45.4 },
      snapRadius: 5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-breathe' },
    },
    {
      id: 'large-plant',
      label: 'Potted Cactus',
      kitbitzId: 'interior-kit:OrganicCeramic-V-L-Yellow400@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/OrganicCeramic-V-L-Yellow400.svg',
      target: { x: 8, y: 62, w: 10, h: 41.9 },
      snapRadius: 5,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-sway' },
    },
    {
      id: 'side-table',
      label: 'Side Table',
      kitbitzId: 'interior-kit:SquaredTable-Wood-V-M-Brown500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/SquaredTable-Wood-V-M-Brown500.svg',
      target: { x: 52, y: 78, w: 10, h: 24.5 },
      snapRadius: 5,
      animation: { entrance: 'anim-settle', ambient: 'anim-none' },
    },
    {
      id: 'hanging-lamp',
      label: 'Hanging Lamp',
      kitbitzId: 'interior-kit:Hanglamp green@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/Hanglamp%20green.svg',
      target: { x: 30, y: 25, w: 7, h: 34.9 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'rug',
      label: 'Rug',
      kitbitzId: 'interior-kit:BigRug-Textile-V-XL-Teal400@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/BigRug-Textile-V-XL-Teal400.svg',
      target: { x: 35, y: 74, w: 20, h: 51.0 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
    {
      id: 'bonsai',
      label: 'Bonsai Tree',
      kitbitzId: 'interior-kit:Bonzai2-OrganicCeramic-V-M-Grassn500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/interior-kit/Bonzai2-OrganicCeramic-V-M-Grassn500.svg',
      target: { x: 70, y: 80, w: 8, h: 15.9 },
      snapRadius: 5,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-sway' },
    },
  ],
}

const CITY_STREET_01: Level = {
  id: 'city-street-01',
  kit: 'city-kit',
  name: 'Corner Bus Stop',
  backgroundClass: 'bg-[#e4ded2]',
  pieces: [
    {
      id: 'building',
      label: 'Storefront Building',
      kitbitzId: 'city-kit:Building 04@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/Building%2004.svg',
      target: { x: 20, y: 48, w: 22, h: 76.4 },
      snapRadius: 6,
      animation: { entrance: 'anim-settle', ambient: 'anim-none' },
    },
    {
      id: 'bus-stop',
      label: 'Bus Stop',
      kitbitzId: 'city-kit:BusStandCurved-Metal-H-L-Purple500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/BusStandCurved-Metal-H-L-Purple500.svg',
      target: { x: 62, y: 74, w: 22, h: 36.6 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
    {
      id: 'street-lamp',
      label: 'Street Lamp',
      kitbitzId: 'city-kit:StreetlightClassic-Metal-V-M-Slate600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/StreetlightClassic-Metal-V-M-Slate600.svg',
      target: { x: 90, y: 58, w: 6, h: 36.0 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-none' },
    },
    {
      id: 'hydrant',
      label: 'Fire Hydrant',
      kitbitzId: 'city-kit:FireHydrant-Metal-V-M-Red600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/FireHydrant-Metal-V-M-Red600.svg',
      target: { x: 40, y: 88, w: 6, h: 21.3 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-none' },
    },
    {
      id: 'trash-can',
      label: 'Trash Can',
      kitbitzId: 'city-kit:TrashCan-Metal-V-M-Slate300@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/TrashCan-Metal-V-M-Slate300.svg',
      target: { x: 80, y: 88, w: 7, h: 22.9 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-none' },
    },
    {
      id: 'traffic-light',
      label: 'Traffic Light',
      kitbitzId: 'city-kit:TrafficLightLeft-Metal-V-L-Slate600-W@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/TrafficLightLeft-Metal-V-L-Slate600-W.svg',
      target: { x: 8, y: 58, w: 8, h: 23.7 },
      snapRadius: 5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-pulse-soft' },
    },
  ],
}

const CITY_PARK_01: Level = {
  id: 'city-park-01',
  kit: 'city-kit',
  name: 'Garden Plaza',
  backgroundClass: 'bg-[#e8ead4]',
  pieces: [
    {
      id: 'building',
      label: 'Library Building',
      kitbitzId: 'city-kit:Building 09@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/Building%2009.svg',
      target: { x: 82, y: 48, w: 20, h: 77.6 },
      snapRadius: 6,
      animation: { entrance: 'anim-settle', ambient: 'anim-none' },
    },
    {
      id: 'potted-tree',
      label: 'Potted Tree',
      kitbitzId: 'city-kit:Planter@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/Planter.svg',
      target: { x: 15, y: 52, w: 12, h: 47.5 },
      snapRadius: 5,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-sway' },
    },
    {
      id: 'flower-bed',
      label: 'Flower Garden Bed',
      kitbitzId: 'city-kit:Garden Island@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/Garden%20Island.svg',
      target: { x: 45, y: 88, w: 18, h: 19.2 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
    {
      id: 'street-lamp',
      label: 'Street Lamp',
      kitbitzId: 'city-kit:StreetlightModernLeft-Metal-V-L-Slate500-W@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/StreetlightModernLeft-Metal-V-L-Slate500-W.svg',
      target: { x: 60, y: 55, w: 6, h: 19.9 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-none' },
    },
    {
      id: 'trash-can',
      label: 'Trash Can',
      kitbitzId: 'city-kit:TrashCan-Metal-V-M-Slate600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/TrashCan-Metal-V-M-Slate600.svg',
      target: { x: 30, y: 86, w: 7, h: 22.9 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-none' },
    },
    {
      id: 'stop-sign',
      label: 'Stop Sign',
      kitbitzId: 'city-kit:TrafficSignStopIcon-Metal-V-L-Red500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/TrafficSignStopIcon-Metal-V-L-Red500.svg',
      target: { x: 8, y: 66, w: 6, h: 36.6 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-none' },
    },
  ],
}

const CITY_ROOFTOP_01: Level = {
  id: 'city-rooftop-01',
  kit: 'city-kit',
  name: 'Solar Rooftop',
  backgroundClass: 'bg-[#e2dade]',
  pieces: [
    {
      id: 'building',
      label: 'Apartment Building',
      kitbitzId: 'city-kit:Building 08@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/Building%2008.svg',
      target: { x: 78, y: 48, w: 19, h: 78.0 },
      snapRadius: 6,
      animation: { entrance: 'anim-settle', ambient: 'anim-none' },
    },
    {
      id: 'solar-panel',
      label: 'Solar Panel',
      kitbitzId: 'city-kit:Solar panel 1@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/Solar%20panel%201.svg',
      target: { x: 28, y: 80, w: 10, h: 32.8 },
      snapRadius: 5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'air-conditioner',
      label: 'Air Conditioner',
      kitbitzId: 'city-kit:AircoUpright-Metal-V-M-Slate300@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/AircoUpright-Metal-V-M-Slate300.svg',
      target: { x: 12, y: 88, w: 8, h: 15.4 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-none' },
    },
    {
      id: 'fire-escape',
      label: 'Fire Escape',
      kitbitzId: 'city-kit:Fire escape@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/Fire%20escape.svg',
      target: { x: 50, y: 55, w: 16, h: 29.5 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-none' },
    },
    {
      id: 'potted-tree',
      label: 'Potted Tree',
      kitbitzId: 'city-kit:Planter@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/Planter.svg',
      target: { x: 90, y: 66, w: 10, h: 39.6 },
      snapRadius: 5,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-sway' },
    },
    {
      id: 'tall-chair',
      label: 'Tall Chair',
      kitbitzId: 'city-kit:Group 10474@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/city-kit/Group%2010474.svg',
      target: { x: 58, y: 82, w: 8, h: 33.6 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-none' },
    },
  ],
}

const HALLOWEEN_PORCH_01: Level = {
  id: 'halloween-porch-01',
  kit: 'halloween-kit',
  name: 'Trick-or-Treat Porch',
  backgroundClass: 'bg-[#e8c9a0]',
  pieces: [
    {
      id: 'jack-o-lantern',
      label: 'Jack-o\'-Lantern',
      kitbitzId: 'halloween-kit:Pumpkin head 1',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Pumpkin%20head%201.svg',
      target: { x: 50, y: 86, w: 9, h: 18.7 },
      snapRadius: 5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'spiderweb',
      label: 'Spiderweb',
      kitbitzId: 'halloween-kit:Spiderweb 2',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Spiderweb%202.svg',
      target: { x: 85, y: 20, w: 14, h: 29.6 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-none' },
    },
    {
      id: 'black-cat',
      label: 'Black Cat',
      kitbitzId: 'halloween-kit:Black cat',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Black%20cat.svg',
      target: { x: 25, y: 88, w: 10, h: 13.0 },
      snapRadius: 5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
    {
      id: 'scarecrow',
      label: 'Scarecrow',
      kitbitzId: 'halloween-kit:Scarecrow',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Scarecrow.svg',
      target: { x: 15, y: 55, w: 13, h: 29.2 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-settle', ambient: 'anim-sway' },
    },
    {
      id: 'bat',
      label: 'Flying Bat',
      kitbitzId: 'halloween-kit:Bat 1',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Bat%201.svg',
      target: { x: 60, y: 25, w: 8, h: 18.8 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-sway' },
    },
    {
      id: 'ghost',
      label: 'Friendly Ghost',
      kitbitzId: 'halloween-kit:Ghost 2',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Ghost%202.svg',
      target: { x: 75, y: 52, w: 11, h: 26.1 },
      snapRadius: 5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-breathe' },
    },
  ],
}

const HALLOWEEN_GRAVEYARD_01: Level = {
  id: 'halloween-graveyard-01',
  kit: 'halloween-kit',
  name: 'Moonlit Graveyard',
  backgroundClass: 'bg-[#cdc2d4]',
  pieces: [
    {
      id: 'tombstone',
      label: 'Mossy Gravestone',
      kitbitzId: 'halloween-kit:Tombstone 2',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Tombstone%202.svg',
      target: { x: 40, y: 78, w: 9, h: 25.9 },
      snapRadius: 5,
      animation: { entrance: 'anim-settle', ambient: 'anim-none' },
    },
    {
      id: 'ghost',
      label: 'Spectral Ghost',
      kitbitzId: 'halloween-kit:Ghost 1',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Ghost%201.svg',
      target: { x: 65, y: 52, w: 12, h: 32.9 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-breathe' },
    },
    {
      id: 'dead-tree',
      label: 'Barren Tree',
      kitbitzId: 'halloween-kit:Dead Tree',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Dead%20Tree.svg',
      target: { x: 15, y: 48, w: 15, h: 38.7 },
      snapRadius: 6,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-sway' },
    },
    {
      id: 'grave',
      label: 'Excavated Grave',
      kitbitzId: 'halloween-kit:Grave',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Grave.svg',
      target: { x: 40, y: 84, w: 11, h: 31.6 },
      snapRadius: 5,
      animation: { entrance: 'anim-settle', ambient: 'anim-none' },
    },
    {
      id: 'bone',
      label: 'Bone Prop',
      kitbitzId: 'halloween-kit:Bone-1',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Bone-1.svg',
      target: { x: 60, y: 90, w: 6, h: 9.4 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-none' },
    },
    {
      id: 'pumpkin',
      label: 'Smiling Pumpkin',
      kitbitzId: 'halloween-kit:Pumpkin head 2',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Pumpkin%20head%202.svg',
      target: { x: 85, y: 80, w: 8, h: 16.6 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-pulse-soft' },
    },
  ],
}

const HALLOWEEN_WITCH_01: Level = {
  id: 'halloween-witch-01',
  kit: 'halloween-kit',
  name: 'Witch\'s Study',
  backgroundClass: 'bg-[#d9c7d6]',
  pieces: [
    {
      id: 'witch',
      label: 'Witch',
      kitbitzId: 'halloween-kit:Witch',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Witch.svg',
      target: { x: 30, y: 56, w: 18, h: 46.3 },
      snapRadius: 6,
      animation: { entrance: 'anim-settle', ambient: 'anim-sway' },
    },
    {
      id: 'crystal-ball',
      label: 'Crystal Ball',
      kitbitzId: 'halloween-kit:Crystal Ball',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Crystal%20Ball.svg',
      target: { x: 58, y: 70, w: 7, h: 16.0 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'potion-purple',
      label: 'Potion Bottle',
      kitbitzId: 'halloween-kit:Magic potion purple',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Magic%20potion%20purple.svg',
      target: { x: 70, y: 80, w: 6, h: 19.8 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-none' },
    },
    {
      id: 'potion-teal',
      label: 'Potion Flask',
      kitbitzId: 'halloween-kit:Magic potion teal',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Magic%20potion%20teal.svg',
      target: { x: 80, y: 82, w: 6, h: 19.8 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-none' },
    },
    {
      id: 'spider',
      label: 'Eight-Eyed Spider',
      kitbitzId: 'halloween-kit:Spider',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Spider.svg',
      target: { x: 15, y: 25, w: 10, h: 21.1 },
      snapRadius: 5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-sway' },
    },
    {
      id: 'skull-axe',
      label: 'Skull Axe Prop',
      kitbitzId: 'halloween-kit:Skull axe',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/halloween-kit/Skull%20axe.svg',
      target: { x: 50, y: 86, w: 8, h: 19.0 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
  ],
}

const SPACE_STATION_01: Level = {
  id: 'space-station-01',
  kit: 'space-kit',
  name: 'Zero-G Command Deck',
  backgroundClass: 'bg-[#d7e6e2]',
  pieces: [
    {
      id: 'control-panel',
      label: 'Robot Control Panel',
      kitbitzId: 'space-kit:ControlPanelScreen-Metal-V-L-Stone200@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/ControlPanelScreen-Metal-V-L-Stone200.svg',
      target: { x: 50, y: 62, w: 12, h: 32.8 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-settle', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'energy-cell',
      label: 'Energy Cell',
      kitbitzId: 'space-kit:EnergyCellFull-Metal-H-M-Teal300@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/EnergyCellFull-Metal-H-M-Teal300.svg',
      target: { x: 25, y: 82, w: 10, h: 11.7 },
      snapRadius: 5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'energy-crate',
      label: 'Energy Crate',
      kitbitzId: 'space-kit:EnergyCrate-Metal-V-L-Teal400@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/EnergyCrate-Metal-V-L-Teal400.svg',
      target: { x: 78, y: 60, w: 9, h: 38.0 },
      snapRadius: 5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
    {
      id: 'planet',
      label: 'Ringed Planet',
      kitbitzId: 'space-kit:Planet1-Gas-H-L-Teal400@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/Planet1-Gas-H-L-Teal400.svg',
      target: { x: 85, y: 20, w: 20, h: 30.1 },
      snapRadius: 6,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-sway' },
    },
    {
      id: 'hologram-monitor',
      label: 'Holographic Printer',
      kitbitzId: 'space-kit:HologramMonitor-Metal-V-L-Stone300@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/HologramMonitor-Metal-V-L-Stone300.svg',
      target: { x: 18, y: 45, w: 10, h: 35.1 },
      snapRadius: 5,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'baby-alien',
      label: 'Happy Baby Alien',
      kitbitzId: 'space-kit:BabyAlienHappy-Unknown-H-S-Teal100@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/BabyAlienHappy-Unknown-H-S-Teal100.svg',
      target: { x: 55, y: 86, w: 9, h: 17.6 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-breathe' },
    },
  ],
}

const SPACE_PLANET_01: Level = {
  id: 'space-planet-01',
  kit: 'space-kit',
  name: 'Alien Garden Outpost',
  backgroundClass: 'bg-[#e2d9ec]',
  pieces: [
    {
      id: 'mushroom',
      label: 'Alien Mushroom',
      kitbitzId: 'space-kit:AlienMushroom-Organic-V-M-Teal400@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/AlienMushroom-Organic-V-M-Teal400.svg',
      target: { x: 25, y: 82, w: 8, h: 21.0 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-breathe' },
    },
    {
      id: 'alien-tree',
      label: 'Bubble Pod Tree',
      kitbitzId: 'space-kit:AlienPlant-Organic-V-L-Teal700@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/AlienPlant-Organic-V-L-Teal700.svg',
      target: { x: 55, y: 55, w: 13, h: 43.3 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-settle', ambient: 'anim-sway' },
    },
    {
      id: 'crystal-formation',
      label: 'Crystal Formation',
      kitbitzId: 'space-kit:CrystalPurpleBush-Rock-V-M-Pink500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/CrystalPurpleBush-Rock-V-M-Pink500.svg',
      target: { x: 82, y: 68, w: 10, h: 23.3 },
      snapRadius: 5,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'floating-crystal',
      label: 'Floating Crystal',
      kitbitzId: 'space-kit:FloatingCrystal-Rock-V-L-Purple500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/FloatingCrystal-Rock-V-L-Purple500.svg',
      target: { x: 15, y: 30, w: 7, h: 21.6 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-sway' },
    },
    {
      id: 'alien-creature',
      label: 'Smiling Shadow Creature',
      kitbitzId: 'space-kit:AlienCreature-Unknown-H-S-Pink600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/AlienCreature-Unknown-H-S-Pink600.svg',
      target: { x: 45, y: 86, w: 9, h: 15.1 },
      snapRadius: 5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-breathe' },
    },
    {
      id: 'crater',
      label: 'Impact Crater',
      kitbitzId: 'space-kit:CraterRound-Organic-H-M-Shadows@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/space-kit/CraterRound-Organic-H-M-Shadows.svg',
      target: { x: 75, y: 87, w: 14, h: 25.4 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
  ],
}

const PIRATE_TREASURE_01: Level = {
  id: 'pirate-treasure-01',
  kit: 'pirate-kit',
  name: 'Castaway Treasure Cove',
  backgroundClass: 'bg-[#f0dfb8]',
  pieces: [
    {
      id: 'coin-pile',
      label: 'Coin Pile',
      kitbitzId: 'pirate-kit:DoubloonStack-Gold-V-S-Yellow400@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/pirate-kit/DoubloonStack-Gold-V-S-Yellow400.svg',
      target: { x: 50, y: 86, w: 8, h: 17.6 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-pulse-soft' },
    },
    {
      id: 'palm-tree',
      label: 'Palm Tree',
      kitbitzId: 'pirate-kit:Palm-Organic-V-M-Lime600@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/pirate-kit/Palm-Organic-V-M-Lime600.svg',
      target: { x: 20, y: 45, w: 14, h: 40.0 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-settle', ambient: 'anim-sway' },
    },
    {
      id: 'rum-bottle',
      label: 'Pirate Rum Bottle',
      kitbitzId: 'pirate-kit:RumBottleTop-Glass-V-S-Yellow900@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/pirate-kit/RumBottleTop-Glass-V-S-Yellow900.svg',
      target: { x: 65, y: 88, w: 5, h: 19.6 },
      snapRadius: 4,
      animation: { entrance: 'anim-drop-in', ambient: 'anim-none' },
    },
    {
      id: 'shell',
      label: 'Scallop Shell',
      kitbitzId: 'pirate-kit:Shell1-Organic-H-S-Teal400@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/pirate-kit/Shell1-Organic-H-S-Teal400.svg',
      target: { x: 80, y: 90, w: 5, h: 10.3 },
      snapRadius: 4,
      animation: { entrance: 'anim-spin-in', ambient: 'anim-none' },
    },
    {
      id: 'anchor',
      label: 'Ship Anchor',
      kitbitzId: 'pirate-kit:Anchor-Metal-V-L-Slate500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/pirate-kit/Anchor-Metal-V-L-Slate500.svg',
      target: { x: 80, y: 58, w: 13, h: 26.7 },
      snapRadius: 5.5,
      animation: { entrance: 'anim-slide-up', ambient: 'anim-none' },
    },
    {
      id: 'crab',
      label: 'Cheerful Crab',
      kitbitzId: 'pirate-kit:CrabFront-Organic-H-M-Red500@2x',
      svgUrl:
        'https://raw.githubusercontent.com/CaptExcellent/kits-library-assets/a3a62693e48b356cc143840c71731a2d40267033/kits/pirate-kit/CrabFront-Organic-H-M-Red500.svg',
      target: { x: 35, y: 90, w: 8, h: 10.6 },
      snapRadius: 4.5,
      animation: { entrance: 'anim-bounce-in', ambient: 'anim-breathe' },
    },
  ],
}

export const LEVELS: Level[] = [
  INTERIOR_LIVING_01,
  INTERIOR_KITCHEN_01,
  INTERIOR_BEDROOM_01,
  INTERIOR_OFFICE_01,
  INTERIOR_SUNROOM_01,
  CITY_STREET_01,
  CITY_PARK_01,
  CITY_ROOFTOP_01,
  HALLOWEEN_PORCH_01,
  HALLOWEEN_GRAVEYARD_01,
  HALLOWEEN_WITCH_01,
  SPACE_STATION_01,
  SPACE_PLANET_01,
  PIRATE_TREASURE_01,
]

/**
 * Pure UTC-day-bucketed index, independent of LEVELS.length so the rotation
 * math stays unit-testable regardless of roster size. LEVELS_EPOCH is
 * UTC-midnight-aligned, so flooring (now - epoch) / msPerDay buckets any
 * instant by its UTC calendar date, not local calendar date.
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

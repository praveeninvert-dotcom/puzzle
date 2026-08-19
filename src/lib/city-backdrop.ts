export type BackdropHeightClass = 'tall' | 'medium' | 'short'

export interface BackdropBuilding {
  kitbitzId: string
  sourceUrl: string
  heightClass: BackdropHeightClass
}

/**
 * City-kit background buildings, curated via PLAN 7-01's live MCP research
 * (search_illustrations + prepare_asset_pack against city-kit's Architecture
 * category). These are never puzzle pieces in any level — see
 * selectBackdropBuildings below, which filters against the current level's
 * piece ids as a second guarantee.
 */
export const CITY_BACKDROP_POOL: BackdropBuilding[] = [
  {
    kitbitzId: 'city-kit:Building 11@2x',
    sourceUrl: 'https://assets.kitbitz.art/kits/city-kit/Building%2011.svg',
    heightClass: 'tall',
  },
  {
    kitbitzId: 'city-kit:Building 12@2x',
    sourceUrl: 'https://assets.kitbitz.art/kits/city-kit/Building%2012.svg',
    heightClass: 'medium',
  },
  {
    kitbitzId: 'city-kit:Building 07@2x',
    sourceUrl: 'https://assets.kitbitz.art/kits/city-kit/Building%2007.svg',
    heightClass: 'short',
  },
  {
    kitbitzId: 'city-kit:Building 02@2x',
    sourceUrl: 'https://assets.kitbitz.art/kits/city-kit/Building%2002.svg',
    heightClass: 'medium',
  },
  {
    kitbitzId: 'city-kit:Building 06@2x',
    sourceUrl: 'https://assets.kitbitz.art/kits/city-kit/Building%2006.svg',
    heightClass: 'tall',
  },
]

/**
 * Given a level's piece kitbitzIds, return backdrop buildings that don't
 * conflict with any puzzle piece in the current level.
 */
export function selectBackdropBuildings(levelPieceIds: string[]): BackdropBuilding[] {
  return CITY_BACKDROP_POOL.filter((building) => !levelPieceIds.includes(building.kitbitzId))
}

import type { Page } from '@playwright/test'

const MOCK_SVG = '<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#ccc"/></svg>'

/**
 * Stubs the live Kitbitz MCP + CDN so E2E specs don't depend on a real,
 * unauthenticated, rate-limited third-party service. Echoes back whatever
 * assetIds prepare_asset_pack was called with, so it works for any of the
 * 14 rotating levels without hard-coding kitbitzIds.
 */
export async function mockKitbitzAssets(page: Page): Promise<void> {
  await page.route('**/api/mcp', async (route) => {
    const body = route.request().postDataJSON() as {
      id: number
      params: { arguments: { assetIds: string[] } }
    }
    const assetIds = body.params.arguments.assetIds
    const result = {
      files: assetIds.map((assetId) => ({
        assetId,
        sourceUrl: `https://raw.githubusercontent.com/mock/${encodeURIComponent(assetId)}.svg`,
      })),
      unavailable: [],
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: body.id,
        result: { content: [{ type: 'text', text: JSON.stringify(result) }] },
      }),
    })
  })

  await page.route('https://raw.githubusercontent.com/mock/**', async (route) => {
    await route.fulfill({ status: 200, contentType: 'image/svg+xml', body: MOCK_SVG })
  })
}

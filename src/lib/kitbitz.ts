import { normalizeSVG } from '@/lib/utils/svg-normalize'
import type { PieceConfig } from '@/types/puzzle'

export const MCP_ENDPOINT = 'https://kitbitz.art/api/mcp'

interface McpToolCallResult {
  content: Array<{ type: string; text?: string }>
}

interface McpResponse<T> {
  jsonrpc: '2.0'
  id: number
  result?: T
  error?: { code: number; message: string }
}

let requestId = 0

/**
 * POSTs a single JSON-RPC tools/call to the Kitbitz MCP endpoint and returns
 * the tool's structured JSON payload (parsed from the first text content block).
 */
async function callMCP<T>(tool: string, params: Record<string, unknown>): Promise<T> {
  const response = await fetch(MCP_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: ++requestId,
      method: 'tools/call',
      params: { name: tool, arguments: params },
    }),
  })

  if (!response.ok) {
    throw new Error(`Kitbitz MCP request failed: ${response.status}`)
  }

  const body = (await response.json()) as McpResponse<McpToolCallResult>

  if (body.error) {
    throw new Error(`Kitbitz MCP error: ${body.error.message}`)
  }

  const text = body.result?.content.find((block) => block.type === 'text')?.text
  if (!text) {
    throw new Error('Kitbitz MCP returned no content')
  }

  return JSON.parse(text) as T
}

interface PrepareAssetPackFile {
  assetId: string
  sourceUrl: string
}

interface PrepareAssetPackResult {
  files: PrepareAssetPackFile[]
  unavailable: Array<{ assetId: string; reason?: string }>
}

/**
 * Batches all kitbitzIds for a level into a single prepare_asset_pack call,
 * fetches each raw SVG from its CDN URL, and returns normalized markup keyed
 * by kitbitzId. Never throws — callers get an error via the caller's own
 * try/catch (see useKitbitz), matching the "graceful over crashing" rule.
 */
export async function getSVGMarkup(kitbitzIds: string[]): Promise<Record<string, string>> {
  const pack = await callMCP<PrepareAssetPackResult>('prepare_asset_pack', {
    assetIds: kitbitzIds,
    preferredFormat: 'svg',
  })

  const entries = await Promise.all(
    pack.files.map(async (file) => {
      const svgResponse = await fetch(file.sourceUrl)
      if (!svgResponse.ok) {
        throw new Error(`Failed to fetch SVG for ${file.assetId}: ${svgResponse.status}`)
      }
      const rawSVG = await svgResponse.text()
      return [file.assetId, normalizeSVG(rawSVG)] as const
    }),
  )

  if (pack.unavailable.length > 0) {
    throw new Error(`Kitbitz MCP could not resolve: ${pack.unavailable.map((u) => u.assetId).join(', ')}`)
  }

  return Object.fromEntries(entries)
}

export function collectKitbitzIds(pieces: PieceConfig[]): string[] {
  return pieces.map((piece) => piece.kitbitzId)
}

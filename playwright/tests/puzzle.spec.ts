import { test, expect } from '@playwright/test'

test('keyboard-only: can place all pieces without a mouse', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  await page.waitForSelector('[data-testid="tray-piece"]')

  const initialCount = await page.locator('[data-testid="tray-piece"]').count()
  expect(initialCount).toBeGreaterThan(0)

  // Tab past the skip link to the first tray piece, then place every piece
  // with Enter alone — focus moves to the next unplaced piece automatically
  // after each placement (ACCESSIBILITY-STANDARDS.md keyboard fallback).
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  for (let i = 0; i < initialCount; i++) {
    await page.keyboard.press('Enter')
  }

  await expect(page.locator('[data-testid="tray-piece"]')).toHaveCount(0)
})

test('drag and drop places a piece and locks it in its target', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  // Scoped to the tray region: PlacedPiece on the canvas reuses the same
  // data-testid (it's still a retriable, draggable piece), so an unscoped
  // query can't tell "left the tray" apart from "landed off-target".
  const trayPieces = page.locator('section[aria-label*="Piece tray"] [data-testid="tray-piece"]')
  const firstPiece = trayPieces.first()
  await firstPiece.waitFor()
  const initialCount = await trayPieces.count()

  const canvas = page.locator('#puzzle-canvas')
  const canvasBox = await canvas.boundingBox()
  const pieceBox = await firstPiece.boundingBox()
  if (!canvasBox || !pieceBox) throw new Error('Expected canvas and piece to be visible')

  // The first configured piece (Rug) targets x=50% y=72% of the canvas — drop it there directly.
  const targetX = canvasBox.x + canvasBox.width * 0.5
  const targetY = canvasBox.y + canvasBox.height * 0.72

  await page.mouse.move(pieceBox.x + pieceBox.width / 2, pieceBox.y + pieceBox.height / 2)
  await page.mouse.down()
  await page.mouse.move(targetX, targetY, { steps: 15 })
  await page.mouse.up()

  await expect(trayPieces).toHaveCount(initialCount - 1)
  await expect(page.getByRole('img', { name: /placed/i })).toHaveCount(1)
})

test('MCP error shows a friendly error state with retry', async ({ page }) => {
  await page.route('**/api/mcp', (route) => route.abort())
  await page.goto('/')
  await expect(page.getByText(/couldn.t load puzzle assets/i)).toBeVisible()
  await expect(page.getByRole('button', { name: /retry/i })).toBeVisible()
})

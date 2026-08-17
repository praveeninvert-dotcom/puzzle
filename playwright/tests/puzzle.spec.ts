import { test, expect } from '@playwright/test'
import { mockKitbitzAssets } from './helpers/mock-kitbitz'

test('keyboard-only: can place all pieces without a mouse', async ({ page }) => {
  await mockKitbitzAssets(page)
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
  await mockKitbitzAssets(page)
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  // Scoped to the tray region: PlacedPiece on the canvas reuses the same
  // data-testid (it's still a retriable, draggable piece), so an unscoped
  // query can't tell "left the tray" apart from "landed off-target".
  const trayPieces = page.locator('section[aria-label*="Piece tray"] [data-testid="tray-piece"]')
  const firstPiece = trayPieces.first()
  await firstPiece.waitFor()
  const initialCount = await trayPieces.count()

  const pieceBox = await firstPiece.boundingBox()
  // Ghost outlines render one-per-unlocked-piece in level.pieces order (aria-hidden,
  // decorative), so the first one marks the first tray piece's actual target — reading
  // it here keeps the test correct regardless of which of the 14 levels UTC-rotates in
  // on a given day, instead of hard-coding one level's target percentages.
  const firstGhost = page.locator('#puzzle-canvas > div[aria-hidden="true"] > div').first()
  const ghostBox = await firstGhost.boundingBox()
  if (!ghostBox || !pieceBox) throw new Error('Expected ghost outline and piece to be visible')

  const targetX = ghostBox.x + ghostBox.width / 2
  const targetY = ghostBox.y + ghostBox.height / 2

  await page.mouse.move(pieceBox.x + pieceBox.width / 2, pieceBox.y + pieceBox.height / 2)
  await page.mouse.down()
  await page.mouse.move(targetX, targetY, { steps: 15 })
  await page.mouse.up()

  await expect(trayPieces).toHaveCount(initialCount - 1)
  await expect(page.getByRole('img', { name: /placed/i })).toHaveCount(1)
})

test('completion card shows elapsed time, streak badge, and a working copy-link button', async ({ page }) => {
  await mockKitbitzAssets(page)
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  await page.waitForSelector('[data-testid="tray-piece"]')

  const initialCount = await page.locator('[data-testid="tray-piece"]').count()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  for (let i = 0; i < initialCount; i++) {
    await page.keyboard.press('Enter')
  }

  const dialog = page.getByRole('dialog', { name: /room complete/i })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText(/^\d+:\d{2}$/)).toBeVisible()
  // Streak badge presence depends on prior play history (fresh browser context
  // here means streak === 1 on first completion) — see lib/streak.test.ts and
  // completion-card.test.tsx for the streak-count matrix; this only confirms
  // it renders when it should, across engines.
  await expect(dialog.getByText(/1-day streak/i)).toBeVisible()

  // The clipboard write itself (navigator.clipboard.writeText) is already
  // covered by completion-card.test.tsx's jsdom-mocked unit test — headless
  // clipboard permission grants are flaky/unsupported across engines here,
  // so this only confirms the button is present, focused, and clickable.
  const copyButton = dialog.getByRole('button', { name: /copy link/i })
  await expect(copyButton).toBeFocused()
  await copyButton.click()
})

test('MCP error shows a friendly error state with retry', async ({ page }) => {
  await page.route('**/api/mcp', (route) => route.abort())
  await page.goto('/')
  await expect(page.getByText(/couldn.t load puzzle assets/i)).toBeVisible()
  await expect(page.getByRole('button', { name: /retry/i })).toBeVisible()
})

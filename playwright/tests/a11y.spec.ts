import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mockKitbitzAssets } from './helpers/mock-kitbitz'

test.describe('Accessibility', () => {
  test('initial load state', async ({ page }) => {
    await mockKitbitzAssets(page)
    await page.goto('/')
    await page.waitForSelector('[data-testid="tray-piece"]')
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(results.violations).toEqual([])
  })

  test('mid-game state', async ({ page }) => {
    await mockKitbitzAssets(page)
    await page.goto('/')
    await page.waitForSelector('[data-testid="tray-piece"]')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(results.violations).toEqual([])
  })

  test('completion state', async ({ page }) => {
    await mockKitbitzAssets(page)
    await page.goto('/')
    await page.waitForSelector('[data-testid="tray-piece"]')
    const initialCount = await page.locator('[data-testid="tray-piece"]').count()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    for (let i = 0; i < initialCount; i++) {
      await page.keyboard.press('Enter')
    }
    const dialog = page.getByRole('dialog', { name: /room complete/i })
    await dialog.waitFor()
    // .animate-fade-in runs for 0.25s (styles/animations.css) — waiting for it
    // to finish before scanning avoids catching axe's color-contrast check
    // mid-transition, where the card is still partway to full opacity.
    await expect(dialog).toHaveCSS('opacity', '1')
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(results.violations).toEqual([])
  })
})

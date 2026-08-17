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
})

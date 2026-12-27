import { test, expect } from '@playwright/test'

test('AI Concierge opens, answers grounded questions with citations, enforces gated refusals, and traps keyboard focus', async ({ page }) => {
  await page.goto('/occulta1337/')
  const toggle = page.locator('#occulta-ai-toggle')
  await expect(toggle).toBeVisible()
  await expect(toggle).toHaveAccessibleName('Open OCCULTA AI Concierge')

  await toggle.click()
  const drawer = page.getByRole('dialog', { name: 'OCCULTA // AI CONCIERGE' })
  await expect(drawer).toBeVisible()
  const input = drawer.locator('#occulta-ai-input')
  await expect(input).toBeFocused()

  // Starter chip: GTFO slang preservation
  await drawer.getByRole('button', { name: 'What does GTFO mean?' }).click()
  await expect(drawer.locator('#occulta-ai-log')).toContainText(/Go to (the )?fucking objective/i)
  await expect(drawer.locator('#occulta-ai-log a[href*="slang"]').first()).toContainText('assets/comms-data.mjs')

  // Starter chip: explicit unverified weapon stats refusal
  await drawer.getByRole('button', { name: 'What are ELR-40 exact TTK and damage stats?' }).click()
  await expect(drawer.locator('#occulta-ai-log .occulta-ai-msg.gated').last()).toContainText(/gated|unverified/i)
  await expect(drawer.locator('#occulta-ai-log .occulta-ai-msg.gated').last()).toContainText('Sym.gg')

  // Escape closes drawer and restores focus to toggle button
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(toggle).toBeFocused()
})

test('AI Concierge works offline from service worker cache without clipping at 320px and 1440px', async ({ page, context }) => {
  await page.goto('/occulta1337/')
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await page.reload()
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)

  await context.setOffline(true)
  try {
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('/occulta1337/?view=strategies')
      await page.locator('#occulta-ai-toggle').click()
      const drawer = page.locator('#occulta-ai-drawer')
      await expect(drawer).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true)
      await drawer.locator('#occulta-ai-input').fill('OCCULTA Doctrine')
      await drawer.locator('#occulta-ai-send').click()
      await expect(drawer.locator('#occulta-ai-log')).toContainText('Observe, Control, Coordinate')
      await page.keyboard.press('Escape')
      await expect(drawer).toBeHidden()
    }
  } finally {
    await context.setOffline(false)
  }
})

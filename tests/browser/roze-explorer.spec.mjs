import { test, expect } from '@playwright/test'

test('ROZE Explorer filters builds, adjusts FTK with Strafe % slider, displays moving ADS deltas, and compares builds side-by-side', async ({ page }) => {
  await page.goto('/occulta1337/?view=tools#roze-explorer')
  const explorer = page.locator('#roze-explorer')
  await expect(explorer).toBeVisible()
  await expect(explorer.locator('#roze-status')).toContainText('55 ROZE 2.1.3.0 builds')
  const sourceDocLink = explorer.locator('#roze-source-doc-link')
  await expect(sourceDocLink).toBeVisible()
  await expect(sourceDocLink).toHaveText('Original Doc (ROZE / Made for Enders)')
  await expect(sourceDocLink).toHaveAttribute('href', 'https://docs.google.com/document/d/1w4TlREPJtB2onm7HinKaBMspNcmcKlv6XJIHCpoP5Jc/edit')
  await expect(sourceDocLink).toHaveAttribute('target', '_blank')
  await expect(sourceDocLink).toHaveAttribute('rel', 'noopener noreferrer')

  // Class filter + search + Escape clear
  await explorer.locator('[data-roze-class="SMGs"]').click()
  await expect(explorer.locator('#roze-panel-builds .roze-card')).toHaveCount(12)
  const search = explorer.locator('#roze-search')
  await search.fill('PP-19')
  await expect(explorer.locator('#roze-panel-builds .roze-card', { hasText: 'PP-19' }).first()).toBeVisible()
  await expect(explorer.locator('#roze-panel-builds')).toContainText('Synthetic Tip')
  await expect(explorer.locator('#roze-panel-builds')).toContainText('Suppressed:')
  await search.press('Escape')
  await expect(search).toHaveValue('')
  await expect(explorer.locator('#roze-panel-builds .roze-card')).toHaveCount(12)

  // FTK Matrix + Strafe % slider recalculates live
  await explorer.locator('[data-roze-class="ARs"]').click()
  await explorer.locator('[data-roze-tab="ftk"]').click()
  const ftkTable = explorer.locator('#roze-panel-ftk table')
  await expect(ftkTable).toContainText('SOR-556')
  const beforeTxt = await ftkTable.locator('tr', { hasText: 'SOR-556' }).innerText()
  const slider = explorer.locator('#roze-strafe-slider')
  await slider.fill('100')
  await slider.dispatchEvent('input')
  await expect(explorer.locator('#roze-strafe-value')).toHaveText('100% strafing / 0% stationary')
  const afterTxt = await ftkTable.locator('tr', { hasText: 'SOR-556' }).innerText()
  expect(afterTxt).not.toEqual(beforeTxt)
  expect(afterTxt).toContain('56.0f')

  // Moving ADS hitrate delta table (0.32° vs 0.22°)
  await explorer.locator('[data-roze-class="All"]').click()
  await explorer.locator('[data-roze-tab="moving"]').click()
  await expect(explorer.locator('#roze-panel-moving')).toContainText('+5.8 pp')
  await expect(explorer.locator('#roze-panel-moving')).toContainText('AK-205')
  await expect(explorer.locator('#roze-panel-moving')).toContainText('+12.6')

  // Side-by-side comparison mode + documented matchup tables
  await explorer.locator('[data-roze-tab="compare"]').click()
  await expect(explorer.locator('#roze-panel-compare')).toContainText('M4A1')
  await expect(explorer.locator('#roze-panel-compare')).toContainText('AK-205')
  await expect(explorer.locator('#roze-panel-compare')).toContainText('RPK-74M: 30 vs 45 Rounds')
  await expect(explorer.locator('#roze-panel-compare')).toContainText('PP-19: 30 Rounds vs 20 Fast')
  await expect(explorer.locator('#roze-panel-compare')).toContainText('M433 Builds at 30 m')
})

test('ROZE Explorer works offline at 320px and 1440px and AI Concierge cites ROZE 2.1.3.0 builds', async ({ page, context }) => {
  await page.goto('/occulta1337/')
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await page.reload()
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)

  await context.setOffline(true)
  try {
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('/occulta1337/?view=tools#roze-explorer')
      await expect(page.locator('#roze-status')).toContainText('55 ROZE 2.1.3.0 builds')
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true)
    }

    // AI Concierge grounded ROZE citation offline
    await page.locator('#occulta-ai-toggle').click()
    const drawer = page.getByRole('dialog', { name: 'OCCULTA // AI CONCIERGE' })
    await drawer.getByRole('button', { name: 'Compare M4A1 vs AK-205 in ROZE 2.1.3.0 builds' }).click()
    await expect(drawer.locator('#occulta-ai-log')).toContainText('2.1.3.0')
    await expect(drawer.locator('#occulta-ai-log')).toContainText('data/roze-builds-2.1.3.0.json')
    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
  } finally {
    await context.setOffline(false)
  }
})

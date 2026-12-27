import { test, expect } from '@playwright/test'

test('CP07 Weapon Intelligence Lab compares manual configurations, renders SVG chart, persists locally, and keeps presets gated', async ({ page }) => {
  await page.goto('/occulta1337/?view=tools#weapon-intelligence')
  const workbench = page.locator('#weapon-lab-workbench')
  await expect(workbench).toBeVisible()

  await workbench.locator('input[name="name"]').fill('Range Carbine A')
  await workbench.locator('input[name="patch"]').fill('Season 5 Range')
  await workbench.locator('input[name="damage"]').fill('25')
  await workbench.locator('input[name="rpm"]').fill('600')
  await workbench.locator('input[name="mag"]').fill('30')
  await workbench.locator('input[name="reload"]').fill('2')
  await workbench.locator('input[name="velocity"]').fill('1000')
  await workbench.getByRole('button', { name: 'Add manual configuration' }).click()

  await expect(workbench.locator('#wl-comparison')).toContainText('Range Carbine A')
  await expect(workbench.locator('#wl-comparison')).toContainText('300.0 ms')
  await expect(workbench.locator('#weapon-lab-svg')).toBeVisible()

  // Persistence across reload
  await page.reload()
  await expect(page.locator('#wl-comparison')).toContainText('Range Carbine A')

  // Source audit shows gated external datasets
  await page.locator('#wl-source-audit summary').click()
  await expect(page.locator('#wl-source-audit')).toContainText('Skhmt/bf6stats')
  await expect(page.locator('#wl-source-audit')).toContainText('Gated')

  await page.locator('#wl-clear').click()
  await expect(page.locator('#wl-comparison')).toContainText('No manual configurations added yet')
})

test('CP11 Player Stats handles live GameTools season status, 404 player lookup without fabrication, and offline manual snapshots', async ({ page }) => {
  await page.route('https://api.gametools.network/bf6/gameevents/**', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ events: [{ name: 'Season5', active: true, validUntil: { end: { value: 1800359940 } } }] })
  }))
  await page.route('https://api.gametools.network/bf6/stats/**', route => route.fulfill({
    status: 404,
    contentType: 'application/json',
    body: JSON.stringify({ errors: ['Player not found'] })
  }))

  await page.goto('/occulta1337/?view=profile#battlefield')
  const panel = page.locator('#player-stats-workbench')
  await expect(panel).toBeVisible()

  await panel.locator('#ps-check-season').click()
  await expect(panel.locator('#ps-status')).toContainText('State: ready')
  await expect(panel.locator('#ps-live-result')).toContainText('Season5')

  await panel.locator('#ps-lookup-player').click()
  await expect(panel.locator('#ps-status')).toContainText('HTTP 404')
  await expect(panel.locator('#ps-live-result')).toBeEmpty()

  // Manual offline snapshot persistence
  await panel.locator('#ps-manual-snapshots summary').click()
  await panel.locator('#ps-snap-form input[name="label"]').fill('Season 5 Official Snapshot')
  await panel.locator('#ps-snap-form input[name="date"]').fill('2026-12-27')
  await panel.locator('#ps-snap-form input[name="kills"]').fill('120')
  await panel.locator('#ps-snap-form input[name="deaths"]').fill('80')
  await panel.getByRole('button', { name: 'Save manual snapshot' }).click()
  await expect(panel.locator('#ps-snap-list')).toContainText('Season 5 Official Snapshot')

  await page.reload()
  await page.locator('#ps-manual-snapshots summary').click()
  await expect(page.locator('#ps-snap-list')).toContainText('120/80')
})

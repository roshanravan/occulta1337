import { test, expect } from '@playwright/test'

const INTERACTIVE_ROLES = new Set([
  'button', 'link', 'textbox', 'searchbox', 'combobox', 'checkbox', 'radio', 'slider', 'spinbutton'
])

async function auditAxTree(page) {
  const client = await page.context().newCDPSession(page)
  const { nodes } = await client.send('Accessibility.getFullAXTree')
  await client.detach()

  const unnamed = []
  let hasMain = false
  let hasStatus = false
  let headingCount = 0

  for (const node of nodes) {
    if (node.ignored) continue
    const role = String(node.role?.value || '')
    const name = String(node.name?.value || '').trim()
    if (role === 'main') hasMain = true
    if (role === 'status') hasStatus = true
    if (role === 'heading' && name) headingCount++
    if (INTERACTIVE_ROLES.has(role) && !name) {
      unnamed.push(`${role}#${node.nodeId}`)
    }
  }
  return { unnamed, hasMain, hasStatus, headingCount }
}

test('CDP accessibility tree exposes named controls, landmarks, and live status regions across views and dialogs', async ({ page }) => {
  for (const view of ['', 'tools', 'profile', 'maps', 'strategies', 'slang', 'appearance']) {
    await page.goto('/occulta1337/' + (view ? '?view=' + view : ''))
    const audit = await auditAxTree(page)
    expect(audit.unnamed, `Unnamed AX controls on view=${view || 'home'}`).toEqual([])
    expect(audit.hasMain, `Missing main landmark on view=${view || 'home'}`).toBe(true)
    expect(audit.hasStatus, `Missing status live region on view=${view || 'home'}`).toBe(true)
    expect(audit.headingCount, `Expected headings on view=${view || 'home'}`).toBeGreaterThan(0)
  }

  // Open OCCULTA AI Concierge drawer and verify its dialog role, accessible name, and focusable controls in the AX tree
  await page.goto('/occulta1337/')
  await page.locator('#occulta-ai-toggle').click()
  const drawer = page.getByRole('dialog', { name: 'OCCULTA // AI CONCIERGE' })
  await expect(drawer).toBeVisible()
  const dialogAudit = await auditAxTree(page)
  expect(dialogAudit.unnamed).toEqual([])
  await page.keyboard.press('Escape')
  await expect(page.locator('#occulta-ai-toggle')).toBeFocused()
})

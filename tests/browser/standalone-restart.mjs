// Standalone Chromium app-mode cold-start & offline restart verification (CP12 / S106).
// Run from repository root: node tests/browser/standalone-restart.mjs
import { existsSync } from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'

const localBrowsers = path.resolve('node_modules/browsers')
if (!process.env.PLAYWRIGHT_BROWSERS_PATH && existsSync(localBrowsers)) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = localBrowsers
}

const { chromium, expect } = await import('@playwright/test')

const server = spawn(process.platform === 'win32' ? 'python' : 'python3', ['-u', '-c', `from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
class H(SimpleHTTPRequestHandler):
 protocol_version='HTTP/1.1'
 def log_message(self,*a): pass
 def translate_path(self,path):
  return super().translate_path(path.removeprefix('/occulta1337'))
ThreadingHTTPServer.request_queue_size=128
ThreadingHTTPServer.daemon_threads=True
s=ThreadingHTTPServer(('127.0.0.1',0),H)
print(s.server_port)
s.serve_forever()`], { stdio: ['ignore', 'pipe', 'ignore'] })

const dir = await mkdtemp('node_modules/pwa-profile-')
try {
  const baseURL = 'http://127.0.0.1:' + String((await once(server.stdout, 'data'))[0]).trim()
  const url = baseURL + '/occulta1337/'
  const open = (appMode = false) => chromium.launchPersistentContext(dir, {
    channel: 'chromium',
    headless: true,
    args: appMode ? ['--app=' + url] : []
  })
  let c = await open(false)
  try {
    const page = c.pages()[0]
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    await page.evaluate(async () => { await navigator.serviceWorker.register('./sw.js'); await navigator.serviceWorker.ready })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await page.locator('#check-offline').click()
    await expect(page.locator('#offline-status')).toContainText(/available|ready/)
    if (await page.locator('#repair-offline').isVisible()) await page.locator('#repair-offline').click()
    await expect(page.locator('#offline-status')).toContainText('Offline files ready', { timeout: 15000 })
    const onlineStatus = await page.locator('#offline-status').innerText()
    console.log('Online:', onlineStatus)
    await c.close()

    const exited = once(server, 'exit')
    server.kill()
    await exited

    // Cold-start Chromium in standalone app mode with server stopped
    c = await open(true)
    const p = c.pages().find(pg => pg.url().startsWith(url)) || c.pages()[0]
    await p.waitForURL(url)
    await expect(p.locator('footer')).toContainText('Website version')
    expect(await p.evaluate(() => matchMedia('(display-mode: standalone)').matches)).toBe(true)
    expect(await p.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)

    // Verify AI Concierge works completely offline after standalone cold-start
    await p.locator('#occulta-ai-toggle').click()
    await p.locator('#occulta-ai-input').fill('OCCULTA Doctrine')
    await p.locator('#occulta-ai-send').click()
    await expect(p.locator('#occulta-ai-log')).toContainText('Observe, Control, Coordinate')
    await p.keyboard.press('Escape')

    // Verify all 41 historical loadout screenshots decode offline
    await p.goto(url + '?view=profile#loadouts')
    await expect(p.locator('.capture-card')).toHaveCount(41)
    await p.locator('.capture-card img').evaluateAll(list => Promise.all(list.map(i => { i.loading = 'eager'; return i.decode() })))
    console.log('Standalone cold-start offline verified: standalone=true, AI Concierge=ok, 41/41 screenshots decoded.')
  } finally {
    await c.close()
  }
} finally {
  if (server.exitCode === null && !server.killed) server.kill()
  await rm(dir, { recursive: true, force: true }).catch(() => {})
}

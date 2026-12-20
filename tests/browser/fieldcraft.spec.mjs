import {test,expect} from '@playwright/test'
import {tips} from '../../assets/fieldcraft-data.mjs'
const path='/occulta1337/?view=strategies#fieldcraft'

test('Fieldcraft drill navigation, filters, layout and related tips',async({page})=>{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(path)
  const list=page.locator('#fc-list')
  await expect(list.locator('details')).toHaveCount(tips.length)
  for(const tip of tips){
    await page.selectOption('#fc-role','Engineer')
    await page.evaluate(id=>location.hash='tip-'+id,tip.id)
    const card=page.locator('#tip-'+tip.id)
    await expect(card.locator('summary')).toBeFocused()
    await card.getByText('Practice this decision').click()
    await expect(page.locator('#drill-choice')).toHaveValue(String(tip.drill))
  }
  await page.click('#fc-clear')
  await page.fill('#fc-search','defibrillator')
  await expect(list.locator('details:visible')).toHaveCount(1)
  await page.click('#fc-random')
  await page.locator('#tip-revive').getByText(/Related/).click()
  await expect(page.locator('#tip-supply summary')).toBeFocused()
  await page.click('#fc-day')
  await expect(list.locator('summary:focus')).toHaveCount(1)
  for(const width of [320,390,768,1440,3440]){
    await page.setViewportSize({width,height:820})
    expect(await page.locator('#fieldcraft').evaluate(e=>e.scrollWidth<=e.clientWidth+1 && e.getBoundingClientRect().right<=innerWidth+1)).toBe(true)
  }
  expect(errors).toEqual([])
})

test('Fieldcraft favorites backup, validation and offline drill',async({page,context})=>{
  await page.goto(path)
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  await page.click('#tip-repair summary')
  await page.click('#tip-repair button')
  await page.reload()
  await page.click('#fc-saved')
  await expect(page.locator('#fc-list details:visible')).toHaveCount(1)
  await page.getByText('Transfer favorites').click()
  const pending=page.waitForEvent('download')
  await page.click('#fc-export')
  const file=await (await pending).path()
  await page.setInputFiles('#fc-import',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('["supply","unknown"]')})
  await expect(page.locator('#fc-message')).toContainText('Invalid')
  await expect(page.locator('#fc-list details:visible')).toHaveCount(1)
  await page.click('#fc-random')
  await page.click('#tip-repair button')
  await expect(page.locator('#fc-random')).toBeDisabled()
  await page.setInputFiles('#fc-import',file)
  await expect(page.locator('#fc-list details:visible')).toHaveCount(1)
  // Pages may redirect to the canonical host. Only that origin owns the cache.
  const offline = new URL('?view=strategies&offline=yes#tip-repair',page.url())
  expect(offline.pathname).toBe('/occulta1337/')
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL === new URL('./sw.js',location.href).href)
  await context.setOffline(true)
  await page.goto(offline.href)
  await expect(page.locator('#tip-repair button')).toHaveAttribute('aria-pressed','true')
  await page.locator('#tip-repair').getByText('Practice this decision').click()
  await expect(page.locator('#drill-name')).toContainText('Engineer')
  await page.click('#drill-guide')
  await expect(page.locator('#tip-repair summary')).toBeFocused()
})

test('home tip, academy return, GTFO and Gear highlights',async({page})=>{
  await page.goto('/occulta1337/')
  await page.click('#fc-home a')
  await expect(page.locator('#fc-list details[open]')).toHaveCount(1)
  await page.click('#academy-index a[href="#fieldcraft"]')
  await expect(page).toHaveURL(/#fieldcraft$/)
  await page.goto('/occulta1337/?view=slang#comms')
  await page.fill('#comms-q','GTFO')
  await expect(page.locator('#comms-results')).toContainText('objective')
  await page.goto('/occulta1337/?view=profile#gallery')
  await expect(page.locator('#gallery [aria-label="Hardware highlights"]')).toBeVisible()
})

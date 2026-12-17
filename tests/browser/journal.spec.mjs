import {test,expect} from '@playwright/test'

test('journal examples, local persistence, safe imports and report',async({page})=>{
  await page.goto('/occulta1337/?view=strategies#journal')
  const journal = page.locator('#journal')
  await journal.locator('summary').first().click()
  await page.fill('#journal-map','Firestorm')
  await page.click('#load-example')
  await expect(page.locator('#sample')).toContainText('EXAMPLE ONLY')
  await page.click('#clear-example')
  await expect(page.locator('#sample')).toBeEmpty()
  await expect(page.locator('#journal-map')).toHaveValue('Firestorm')
  await expect(page.locator('#journal-list details')).toHaveCount(0)
  await journal.locator('[name=next]').fill('Regroup')
  await page.click('#journal-save')
  await page.reload()
  await expect(page.locator('#journal-count')).toContainText('Regroup')
  const upload = rows => page.setInputFiles('#journal-import',{
    name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(rows))
  })
  const legacy = {map:'<img src=x>',note:'old',date:'2026-01-01',result:'Loss'}
  await upload([legacy,{}])
  await expect(page.locator('#journal-status')).toContainText('Invalid')
  await upload([legacy])
  await expect(page.locator('#journal-list details')).toHaveCount(2)
  await expect(page.locator('#journal-list img')).toHaveCount(0)
  await page.selectOption('#journal-filter','Loss')
  await expect(page.locator('#journal-list details')).toHaveCount(1)
  const download = page.waitForEvent('download')
  await page.click('#journal-report')
  const chunks = []
  for await (const chunk of await (await download).createReadStream()) chunks.push(chunk)
  const report = Buffer.concat(chunks).toString()
  expect(report).toContain('<img src=x>')
  expect(report).not.toContain('Firestorm')
  for (const [width,height] of [[320,640],[390,844],[768,1024],[844,390],[1440,900],[1920,1080],[2560,1440],[3440,1440],[3840,2160]]) {
    await page.setViewportSize({width,height})
    expect(await journal.evaluate(el=>el.scrollWidth<=el.clientWidth+1),String(width)).toBe(true)
  }
})

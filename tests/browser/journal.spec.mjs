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

test('journal restores a full backup and tracks reviewed goals', async ({page}) => {
  await page.goto('/occulta1337/?view=strategies#journal')
  await page.fill('#journal-map','Practice round')
  await page.selectOption('#journal-form [name=progress]','Met')
  await page.fill('#journal-note','First round')
  await page.click('#journal-save')
  await expect(page.locator('#journal-count')).toContainText('Goals met 1/1')
  await page.fill('#journal-search','unmatched')
  await page.locator('#journal details').filter({has:page.locator('#journal-export')}).locator('summary').click()
  const download = page.waitForEvent('download')
  await page.click('#journal-export')
  const path = await (await download).path()
  await page.evaluate(()=>localStorage.removeItem('occulta-journal'))
  await page.reload()
  await expect(page.locator('#journal-list details')).toHaveCount(0)
  await page.setInputFiles('#journal-import',path)
  await expect(page.locator('#journal-count')).toContainText('Goals met 1/1')
  await expect(page.locator('#journal-list')).toContainText('First round')
  await page.setInputFiles('#journal-import',{
    name:'large.json', mimeType:'application/json',buffer:Buffer.alloc(2*1024*1024+1)
  })
  await expect(page.locator('#journal-status')).toContainText('File too large')
  await expect(page.locator('#journal-list details')).toHaveCount(1)
})

test('journal preserves unreadable history and prevents editing it', async ({page})=>{
  await page.addInitScript(()=>localStorage.setItem('occulta-journal','[invalid'))
  await page.goto('/occulta1337/?view=strategies#journal')
  await expect(page.locator('#journal-status')).toContainText('protect existing data')
  await expect(page.locator('#journal-save')).toBeDisabled()
  await expect(page.locator('#journal-import')).toBeDisabled()
  expect(await page.evaluate(()=>localStorage.getItem('occulta-journal'))).toBe('[invalid')
})

test('journal print view contains only filtered text and preserves the draft on conflict',async({page})=>{
  await page.goto('/occulta1337/?view=strategies#journal')
  const map = page.locator('#journal-map')
  for(const name of ['Cairo','Empire State']){
    await map.fill(name)
    await page.fill('#journal-note','<img src=x>')
    await page.click('#journal-save')
  }
  await page.fill('#journal-search','Cairo')
  await page.evaluate(()=>{
    const open = window.open.bind(window)
    window.open = (...args)=>{
      const child = open(...args)
      child.print = ()=>child.document.body.dataset.printed = 'yes'
      return child
    }
  })
  const pending = page.waitForEvent('popup')
  await page.click('#journal-print')
  const child = await pending
  await expect(child.locator('body')).toHaveAttribute('data-printed','yes')
  await expect(child.locator('body')).toContainText('Cairo')
  await expect(child.locator('body')).not.toContainText('Empire State')
  await expect(child.locator('body')).toContainText('<img src=x>')
  await expect(child.locator('img')).toHaveCount(0)
  await child.close()
  await map.fill('Unsaved draft')
  await page.evaluate(()=>localStorage.setItem('occulta-journal','[]'))
  await page.click('#journal-save')
  await expect(page.locator('#journal-status')).toContainText('another tab')
  await expect(map).toHaveValue('Unsaved draft')
  expect(await page.evaluate(()=>localStorage.getItem('occulta-journal'))).toBe('[]')
})

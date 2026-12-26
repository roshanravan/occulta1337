import {test,expect} from '@playwright/test'
test.use({serviceWorkers:'block'})
for(const width of [390,1440])test('hidden gallery avoids screenshot requests at '+width,async({page})=>{
  await page.setViewportSize({width,height:844})
  const shots=[]
  page.on('request',r=>{if(r.url().includes('/assets/loadouts/'))shots.push(r.url())})
  for(const view of ['appearance','tools']){
    await page.goto('/occulta1337/?view='+view)
    await expect(page.locator('.capture-card')).toHaveCount(41)
    await page.waitForLoadState('networkidle')
    expect(shots).toEqual([])
  }
  await page.goto('/occulta1337/?view=profile#loadouts')
  const img=page.locator('.capture-card img').first()
  await img.scrollIntoViewIfNeeded()
  await expect.poll(()=>img.evaluate(i=>i.naturalWidth)).toBeGreaterThan(0)
})

import {test,expect} from '@playwright/test'

test('Gear local media, layout, attribution and keyboard viewer',async({page})=>{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('/occulta1337/?view=profile#rig',{waitUntil:'domcontentloaded'})
  await page.click('#rig a[href="#gallery"]')
  const cards=page.locator('#gallery .gear-card')
  await expect(cards).toHaveCount(24)
  const pictures=cards.locator('.gear-photo')
  await expect(pictures).toHaveCount(24)
  await pictures.evaluateAll(images=>Promise.all(images.map(img=>{img.loading='eager';return img.decode()})))
  for(const card of await cards.all()){
    const name=await card.locator('h3').textContent()
    const image=card.locator('.gear-photo')
    expect(await image.getAttribute('alt')).toContain(name)
    await expect(image).toBeVisible()
    expect(await image.evaluate(i=>i.naturalWidth>=800 && new URL(i.src).origin===location.origin)).toBe(true)
    await expect(card.locator('button')).toBeVisible()
  }
  await expect(page.locator('#gear-xbox-one')).toContainText('Evan-Amos')
  for(const layout of ['grid','list']){
    await page.selectOption('#gear-layout',layout)
    for(const width of [320,390,768,1440,3440]){
      await page.setViewportSize({width,height:820})
      const overflow=await cards.evaluateAll(cs=>cs.filter(c=>c.scrollWidth>c.clientWidth+2||c.getBoundingClientRect().right>innerWidth+1).map(c=>c.id))
      expect(overflow,layout+' '+width).toEqual([])
    }
  }
  await page.setViewportSize({width:390,height:844})
  for(const id of ['tower','xbox-one','pedal','ad1-plus']){
    const button=page.locator('#gear-'+id+' button')
    await button.press('Enter')
    await expect(page.locator('#gear-viewer')).toBeVisible()
    await expect(page.locator('#gear-view-image')).toHaveAttribute('src',new RegExp('/'+id+'[.]'))
    await page.keyboard.press('Escape')
    await expect(button).toBeFocused()
  }
  // The first close event can arrive after the next modal opens.
  await page.evaluate(()=>{
    document.querySelector('#gear-tower button').click()
    document.querySelector('#gear-viewer').close()
    document.querySelector('#gear-xbox-one button').click()
  })
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  await expect(page.locator('#gear-view-image')).toHaveAttribute('src',/\/xbox-one[.]/)
  await page.keyboard.press('Escape')
  await expect(page.locator('#gear-view-image')).not.toHaveAttribute('src',/.+/)
  expect(errors).toEqual([])
})

test('offline Gear renders the complete local collection',async({page,context})=>{
  await page.goto('/occulta1337/?view=profile#gallery')
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  await page.reload()
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  const url=new URL('?view=profile&offline=gear#gallery',page.url())
  await context.setOffline(true)
  await page.goto(url.href)
  const images=page.locator('#gallery .gear-photo')
  await expect(images).toHaveCount(24)
  await images.evaluateAll(nodes=>Promise.all(nodes.map(img=>{img.loading='eager';return img.decode()})))
  await page.click('#gear-ad1-plus button')
  await expect(page.locator('#gear-view-image')).toHaveAttribute('src',/ad1-plus[.]svg$/)
  await page.locator('#gear-view-image').evaluate(img=>img.decode())
  await page.keyboard.press('Escape')
  await page.click('#gear-xbox-one button')
  await expect(page.locator('#gear-caption')).toContainText('Evan-Amos')
  await page.locator('#gear-view-image').evaluate(img=>img.decode())
})

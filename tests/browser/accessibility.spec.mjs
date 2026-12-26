import {test,expect} from '@playwright/test'

test('visible controls have accessible names on home and focused views',async({page})=>{
  const issues=new Set()
  for(const view of ['','tools','profile','maps','strategies','slang','appearance']){
    await page.goto('/occulta1337/?view='+view)
    for(const role of ['button','link','textbox','combobox','checkbox','radio','slider','searchbox','spinbutton']){
      const missing=await page.getByRole(role,{name:/^$/}).evaluateAll(els=>els.map(e=>e.outerHTML.slice(0,105)))
      for(const item of missing)issues.add(item)
    }
  }
  for(const item of issues)console.log('UNNAMED',item)
  expect([...issues]).toEqual([])
})

test('keyboard skip, menu dismissal and meaningful font percentages',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.goto('/occulta1337/')
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main')).toBeFocused()
  const menu=page.locator('#hq-menu')
  await menu.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.locator('#hq-nav-links a').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.press('Enter')
  await page.locator('#hq-nav-links a').last().press('Tab')
  await expect(menu).toHaveAttribute('aria-expanded','false')
  await page.goto('/occulta1337/?view=appearance#reading-settings')
  const slider=page.getByRole('slider',{name:'Font scale',exact:true})
  await slider.press('ArrowRight')
  await expect(slider).toHaveAttribute('aria-valuetext','105%')
  await expect(page.locator('#read-scale-value')).toHaveText('105%')
  await page.reload()
  await expect(slider).toHaveAttribute('aria-valuetext','105%')
})

test('search count stays separate from keyboard results across themes',async({page})=>{
  await page.goto('/occulta1337/?view=profile')
  const search=page.locator('#hq-search')
  const status=page.locator('#hq-search-status')
  await expect(status).toHaveRole('status')
  await search.fill('no-such-qa-phrase-510')
  await expect(status).toHaveText('No matching destinations.')
  for(const theme of ['','night','thermal','arctic','desert','stealth']){
    await page.locator('#hq-theme').selectOption(theme)
    await search.fill('PC optimization playbook')
    await expect(status).toHaveText(/^\d+ matching destinations?/)
    await expect(status.getByRole('link')).toHaveCount(0)
    await search.press('ArrowDown')
    const link=page.locator('#hq-search-results a').first()
    await expect(link).toBeFocused()
    const ratios=await link.evaluate(el=>{
      const lum=color=>color.match(/\d+/g).slice(0,3).reduce((sum,n,i)=>{
        const c=n/255
        return sum+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
      },0)
      function contrast(node,key){
        let bg=node
        while(getComputedStyle(bg).backgroundColor==='rgba(0, 0, 0, 0)')bg=bg.parentElement
        const a=lum(getComputedStyle(node)[key]),b=lum(getComputedStyle(bg).backgroundColor)
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
      }
      return [contrast(document.querySelector('#hq-search-status'),'color'),contrast(el,'color'),contrast(el,'outlineColor')]
    })
    await expect(link).toHaveCSS('outline-style','solid')
    ratios.forEach((ratio,i)=>expect(ratio,theme+' contrast '+i).toBeGreaterThanOrEqual(i===2?3:4.5))
    await link.press('Escape')
    await expect(search).toBeFocused()
    await expect(status).toBeEmpty()
  }
})

test('map screenshot keyboard zoom, pan, reset and focus return',async({page})=>{
  await page.route('https://**/*',route=>route.request().resourceType()==='image'
    ?route.fulfill({path:'banner.webp',contentType:'image/webp'}):route.abort())
  await page.goto('/occulta1337/?view=maps')
  const opener=page.locator('#map-cards a:has(img)').first()
  await opener.scrollIntoViewIfNeeded()
  await expect.poll(()=>opener.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0)
  await opener.press('Enter')
  const viewer=page.getByRole('dialog',{name:/official game screenshot/i})
  await expect(viewer.getByRole('button',{name:'Close'})).toBeFocused()
  const key=k=>page.keyboard.press(k)
  await key('Tab')
  await expect(viewer.getByRole('button',{name:'Zoom out'})).toBeFocused()
  await key('Tab')
  await expect(viewer.getByRole('button',{name:'Zoom in'})).toBeFocused()
  await key('Enter')
  const status=viewer.getByRole('status')
  await expect(status).toHaveText('Zoom 125%')
  await key('Tab')
  await key('Tab')
  const pan=viewer.getByRole('region',{name:'Pan map screenshot'})
  await expect(pan).toBeFocused()
  await key('ArrowRight')
  const offset=()=>pan.evaluate(el=>el.scrollLeft)
  await expect.poll(offset).toBeGreaterThan(0)
  await key('Shift+Tab')
  await key('Enter')
  await expect(status).toHaveText('Zoom 100%')
  await expect.poll(offset).toBe(0)
  await key('Escape')
  await expect(opener).toBeFocused()
})

test('inline links and FPS comparison have accessible cues',async({page})=>{
  await page.goto('/occulta1337/')
  await expect(page.locator('#bench-chart')).toHaveRole('group')
  await expect(page.locator('#bench-chart')).toHaveAccessibleName('Average FPS comparison')
  for(const selector of ['#map-intelligence p a','footer p a']){
    await expect(page.locator(selector).first()).toHaveCSS('text-decoration-line','underline')
  }
})

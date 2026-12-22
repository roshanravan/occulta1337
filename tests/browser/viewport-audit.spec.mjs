import {test,expect} from '@playwright/test'

const views={
  home:'#production-shortcuts',profile:'#loadouts',tools:'#pc-optimization-guide',
  maps:'#map-intelligence',strategies:'#gameplay-academy',slang:'#comms',appearance:'#reading-settings'
}
for(const [view,selector] of Object.entries(views)){
  test('viewport audit / '+view,async({page})=>{
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('/occulta1337/'+(view==='home'?'':'?view='+view))
    if(view==='profile')await page.locator('#archive-timeline summary').click()
    if(view==='slang')await expect(page.locator('#comms-results article')).toHaveCount(173)
    for(const [width,height] of [[320,700],[390,844],[768,1024],[844,390],[1024,768],[1440,900],[1920,1080],[2560,1440],[3440,1440]]){
      await page.setViewportSize({width,height})
      await expect(page.locator(selector)).toBeVisible()
      await expect.poll(()=>page.evaluate(()=>{
        const clipped=[]
        if(document.documentElement.scrollWidth>innerWidth+2)clipped.push('document')
        const nodes=document.querySelectorAll('main > section:not([hidden]), #hq-nav-links a, #hq-menu, #top-appearance, #hq-search, #archive-events button, .hq-jump a')
        for(const el of nodes){
          const r=el.getBoundingClientRect()
          if(r.width && (r.left < -2 || r.right > innerWidth+2))clipped.push(el.id||el.textContent.slice(0,20))
        }
        return clipped
      }),{message:view+' '+width}).toEqual([])
      const menu=page.locator('#hq-menu')
      if(await menu.isVisible()){
        await menu.click()
        await expect(menu).toHaveAttribute('aria-expanded','true')
        await expect(page.locator('#hq-nav-links a').first()).toBeVisible()
        await menu.click()
        await expect(menu).toHaveAttribute('aria-expanded','false')
      }else await expect(page.locator('#hq-nav-links a').first()).toBeVisible()
    }
    expect(errors).toEqual([])
  })
}

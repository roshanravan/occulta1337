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

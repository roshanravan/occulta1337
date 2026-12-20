import {test,expect} from '@playwright/test'

test('map evidence filters and Fieldcraft handoff',async({page})=>{
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('/occulta1337/?view=maps#map-intelligence')
  const results=page.locator('#map-cards article:visible')
  await expect(results).toHaveCount(20)
  await page.selectOption('#map-season','1')
  await expect(results).toHaveCount(2)
  await page.selectOption('#map-vehicles','air')
  await expect(results).toHaveCount(2)
  await page.selectOption('#map-season','2')
  await expect(results).toHaveCount(1)
  await expect(results).toContainText('Contaminated')
  await page.click('#map-clear')
  await page.selectOption('#map-vehicles','infantry')
  await expect(results).toHaveCount(3)
  await page.selectOption('#map-zone-mode','Domination')
  await expect(results).toHaveCount(1)
  await expect(results).toContainText('Saints Quarter')
  await page.click('#map-clear')
  await page.selectOption('#map-zone-mode','Escalation')
  await expect(results).toHaveCount(1)
  await results.getByText('Zones and Fieldcraft',{exact:true}).click()
  await expect(results).toContainText('Scorched Earth')
  for (const width of [320,390,768,1440,3440]) {
    await page.setViewportSize({width,height:820})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),String(width)).toBe(true)
  }
  await results.locator('a[href$="#tip-repair"]').click()
  await expect(page.locator('#tip-repair[open]')).toBeVisible()
  expect(errors).toEqual([])
})

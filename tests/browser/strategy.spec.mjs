import {test,expect} from '@playwright/test'

test('strategy board decisions, links, keyboard, persistence and layout',async({page})=>{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('/occulta1337/?view=strategies#doctrine',{waitUntil:'domcontentloaded'})
  const board=page.locator('#strategy-board')
  await expect(board).toBeVisible()
  await expect(board.getByRole('img',{name:/North Alert/})).toHaveCount(1)
  for(const link of await board.locator('a[href^="#"]').all()){
    await expect(page.locator(await link.getAttribute('href'))).toHaveCount(1)
  }
  for(const width of [320,390,768,1440,3440]){
    await page.setViewportSize({width,height:850})
    expect(await board.evaluate(b=>b.scrollWidth<=b.clientWidth+1 && b.getBoundingClientRect().right<=innerWidth+1),String(width)).toBe(true)
  }
  await page.selectOption('#drill-team','Solo queue')
  await expect(page.locator('#drill-call')).toContainText('friendly icons')
  for(const action of ['Push','Hold','Reset','Hold','Push','Reset']){
    await board.getByRole('button',{name:action,exact:true}).press('Enter')
    await expect(page.locator('#drill-feedback')).toContainText('Same choice')
    await page.click('#drill-next')
    await expect(page.locator('#drill-choice')).toBeFocused()
  }
  await page.reload({waitUntil:'domcontentloaded'})
  await expect(page.locator('#drill-progress')).toContainText('6 of 6')
  await page.selectOption('#drill-level','Beginner')
  await page.fill('#drill-query','ELR-40')
  await expect(page.locator('#drill-stage')).toBeHidden()
  await page.selectOption('#drill-level','Advanced')
  await expect(page.locator('#drill-name')).toContainText('M277')
  await board.getByText('PC practice and match review').click()
  await board.locator('a[href="#journal"]').click()
  await expect(page.locator('#journal')).toBeVisible()
  expect(errors).toEqual([])
})

test('strategy drills available offline',async({page,context})=>{
  await page.goto('/occulta1337/?view=strategies')
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  await page.reload()
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.goto('/occulta1337/?view=strategies#strategy-board')
  await page.fill('#drill-query','crossfire')
  await page.click('#drill-actions button:last-child')
  await expect(page.locator('#drill-feedback')).toContainText('Disengage')
})

test('training topics give reasons, review mistakes and reset',async({page})=>{
  await page.goto('/occulta1337/?view=strategies#academy-quiz')
  await page.selectOption('#academy-topic','Squad play')
  await expect(page.locator('#academy-step')).toContainText('1 of 2')
  await page.locator('#academy-answers button').first().click()
  await expect(page.locator('#academy-feedback')).toContainText('revive')
  await page.click('#academy-next')
  await expect(page.locator('#academy-question')).toBeFocused()
  await page.locator('#academy-answers button').nth(1).click()
  await expect(page.locator('#academy-score')).toContainText('1 / 2 correct • Review Support')
  await page.click('#academy-next')
  await expect(page.locator('#academy-score')).toBeEmpty()
  await page.selectOption('#academy-topic','Game modes')
  await expect(page.locator('#academy-step')).toContainText('1 of 3')
  await page.getByText('Scoreboard fixation and objective focus',{exact:true}).click()
  await page.getByText('Record the decision in your journal').click()
  await expect(page).toHaveURL(/#journal$/)
})

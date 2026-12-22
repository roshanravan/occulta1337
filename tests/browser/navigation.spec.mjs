import {tips} from '../../assets/fieldcraft-data.mjs'
import {test,expect} from '@playwright/test'

test('main navigation, shortcuts and focused views point to reachable sections',async({page})=>{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  for(const view of ['','tools','maps','profile','strategies','slang','appearance']){
    await page.goto('/occulta1337/'+(view?'?view='+view:''),{waitUntil:'domcontentloaded'})
    const bad=await page.evaluate(drills=>{
      const nodes=document.querySelectorAll('#hq-nav-links a,.hq-jump a,#production-shortcuts a,main section:not([hidden]) a[href^="#"]')
      return [...nodes].filter(a=>{
        if(!a.hash||a.closest('section[hidden]'))return false
        // Practice hashes are routes handled by strategy.mjs. Verify every
        // target drill and board, including links rendered in focused views.
        const target=document.getElementById(a.hash.slice(1)) ||
          (Object.hasOwn(drills,a.hash) && document.querySelector('#drill-choice option[value="'+drills[a.hash]+'"]') && document.getElementById('strategy-board'))
        return !target || (a.search===location.search&&!!target.closest('section[hidden]'))
      }).map(a=>a.getAttribute('href'))
    },Object.fromEntries(tips.map(t=>['#practice-'+t.id,t.drill])))
    expect(bad,view).toEqual([])
  }
  expect(errors).toEqual([])
})

test('community links leave profile and search supports keyboard travel and dismissal',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  const profile='/occulta1337/?view=profile#community'
  for(const [name,selector] of [['Gameplay strategies','#doctrine'],['Open Gaming Slang & Comms','#comms']]){
    await page.goto(profile)
    await page.locator('#community').getByRole('link',{name,exact:true}).click()
    await expect(page.locator(selector)).toBeVisible()
  }
  await page.goto(profile)
  const search=page.locator('#hq-search')
  const links=page.locator('#hq-search-results a')
  await search.fill('no-such-qa-phrase-510')
  await expect(links).toHaveCount(0)
  await search.fill('PC optimization playbook')
  await search.press('ArrowDown')
  await expect(links.first()).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(search).toBeFocused()
  await search.press('ArrowDown')
  await page.keyboard.press('Escape')
  await expect(search).toBeFocused()
  await expect(search).toHaveValue('')
  await expect(links).toHaveCount(0)
  await search.fill('PC optimization playbook')
  await search.press('Enter')
  await expect(page).toHaveURL(/occulta1337\/#pc-optimization-playbook$/)
  await expect(page.locator('#pc-optimization-playbook')).toBeVisible()
  await page.goto('/occulta1337/?view=tools')
  await search.fill('PC optimization playbook')
  await search.press('Enter')
  await expect(page).toHaveURL(/view=tools#pc-optimization-playbook$/)
})

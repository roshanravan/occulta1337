import {test,expect} from '@playwright/test'

test('installed shell supports cold offline routes and scoped launch',async({page,context,baseURL})=>{
  const root=new URL('/occulta1337/',baseURL)
  await page.goto(root.href)
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  const client=await context.newCDPSession(page)
  const {installabilityErrors}=await client.send('Page.getInstallabilityErrors')
  expect(installabilityErrors).toEqual([])
  const manifest=await page.evaluate(async()=>{
    const url=document.querySelector('link[rel=manifest]').href
    const data=await (await fetch(url)).json()
    return [data.id,data.start_url,data.scope].map(path=>new URL(path,url).href)
  })
  expect(manifest).toEqual([root.href,root.href,root.href])
  await context.setOffline(true)
  await page.close()
  const fresh=await context.newPage()
  const routes={appearance:'command-center',maps:'map-intelligence',profile:'loadouts',tools:'utilities',slang:'comms',strategies:'doctrine','':'command-center'}
  for(const [view,id] of Object.entries(routes)){
    const url=new URL('?view='+view+'&offline=cold',root)
    const response=await fresh.goto(url.href)
    expect(response.fromServiceWorker()).toBe(true)
    await expect(fresh.locator('footer')).toContainText('Website version')
    await expect(fresh.locator('#'+id)).toBeVisible()
  }
})

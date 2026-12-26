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

test('offline files check restores a missing screenshot without altering personal data',async({page,context})=>{
  await page.goto('/occulta1337/')
  const check=page.locator('#check-offline'),status=page.locator('#offline-status')
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  await page.reload()
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await check.click()
  await expect(status).toContainText(/available|ready/)
  if(await page.locator('#repair-offline').isVisible())await page.locator('#repair-offline').click()
  await expect(status).toContainText('Offline files ready',{timeout:15000})
  expect(await page.evaluate(async()=>{
    localStorage.setItem('occulta-map-note:sample','private draft')
    const key=(await caches.keys()).find(k=>k.startsWith('occulta-hq-'))
    return (await caches.open(key)).delete('./assets/loadouts/capture-41.webp')
  })).toBe(true)
  await check.click()
  await expect(status).toContainText('Restore missing files')
  await page.locator('#repair-offline').click()
  await expect(status).toContainText('Offline files ready')
  expect(await page.evaluate(()=>localStorage.getItem('occulta-map-note:sample'))).toBe('private draft')
  await page.reload()
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.evaluate(async()=>{
    const img=new Image()
    img.src='./assets/loadouts/capture-41.webp'
    await img.decode()
  })
})

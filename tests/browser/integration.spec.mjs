import {test,expect} from '@playwright/test'

const marker='syntheticCanary817'
const raw={schema_version:1,project:'OCCULTA1337',capture_date:'2026-12-20',
  source_photo_count:3,class_loadouts:[],customization_screens:[1,2,3].map(i=>({
    source:{photo_number:i,filename:marker+i+'.png'},weapon:marker+i,variant:'test',
    identity_confidence:'tentative',displayed_badge_level:null,equipped_label:null,
    visible_attachment_labels:[],attachment_list_complete:false,notes:'<img src="bad">',
    unlabeled_icon_values_left_to_right:null,
    game_stats:{DMG:null,ROF:null,MAG:0,HIPFIRE:null,PRECISION:null,CONTROL:null,MOBILITY:null}
  }))}
const json=(data=raw)=>({name:marker+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})

function monitor(page,context){
  const leaks=[]
  context.on('request',r=>{
    if([r.url(),r.postData(),JSON.stringify(r.headers())].some(x=>x?.includes(marker))) leaks.push(r.method())
  })
  page.on('console',m=>{if(m.text().includes(marker)) leaks.push('console')})
  page.on('pageerror',()=>leaks.push('pageerror'))
  return async()=>{
    expect(leaks).toEqual([])
    expect(page.url()).not.toContain(marker)
    expect(await page.evaluate(async token=>{
      if(JSON.stringify([localStorage,sessionStorage,history.state,document.cookie]).includes(token))return 'storage'
      if((await indexedDB.databases()).length)return 'indexedDB'
      for(const name of await caches.keys()){
        const cache=await caches.open(name)
        if(name.includes(token))return 'cache name'
        for(const req of await cache.keys()){
          if(req.url.includes(token))return 'cache key'
          const response=await cache.match(req)
          if((await response.text()).includes(token))return 'cache body'
        }
      }
      return 'clean'
    },marker)).toBe('clean')
  }
}

test('private imports stay local, compare at most two, revoke photos and clear all records',async({page,context})=>{
  const check=monitor(page,context)
  await page.goto('/occulta1337/')
  const file=page.locator('#private-json')
  const cards=page.locator('#private-cards details')
  await file.setInputFiles(json())
  await expect(cards).toHaveCount(3)
  for(const bad of [json({...raw,schema_version:0}),{...json(),buffer:Buffer.from('{')},
    {...json(),name:'wrong.txt'},{...json(),mimeType:'text/plain'},
    {...json(),buffer:Buffer.alloc(1024*1024+1)}]){
    await page.evaluate(()=>document.querySelector('#private-status').textContent='')
    await file.setInputFiles(bad)
    await expect(page.locator('#private-status')).toContainText('preserved')
    await expect(cards).toHaveCount(3)
  }
  await page.fill('#hq-search',marker+'1')
  await expect(page.locator('#hq-search-results a')).toHaveCount(0)
  await page.fill('#hq-search','')
  const png={name:marker+'1.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')}
  await page.setInputFiles('#private-photos',[png,{...png,name:marker+'2.png',mimeType:'text/plain'},{...png,name:marker+'3.png',mimeType:'image/jpeg'},{...png,name:'other.png'}])
  await expect(cards.locator('img')).toHaveCount(1)
  const first=cards.first()
  await first.locator('summary').press('Enter')
  await first.locator('img').evaluate(img=>img.decode())
  const blob=await first.locator('img').getAttribute('src')
  expect(blob).toMatch(/^blob:/)
  await first.getByRole('button',{name:'Favorite'}).press('Enter')
  await page.check('#private-favorites')
  await expect(cards).toHaveCount(1)
  await page.uncheck('#private-favorites')
  for(const row of await cards.all()){
    await row.locator('summary').press('Enter')
    await row.getByRole('button',{name:'Compare',exact:true}).press('Enter')
  }
  await expect(page.locator('#private-status')).toContainText('Remove a selection')
  await expect(page.locator('#private-comparison thead th')).toHaveCount(3)
  await expect(page.locator('#private-comparison')).not.toContainText(marker+'3')
  for(const width of [320,390,768,1440,3440]){
    await page.setViewportSize({width,height:820})
    expect(await page.locator('#private-loadout-archive').evaluate(el=>el.scrollWidth<=el.clientWidth+2),String(width)).toBe(true)
  }
  await check()
  await page.click('#private-clear')
  await expect(page.locator('#private-missing')).toBeEmpty()
  await expect(page.locator('#private-comparison')).toBeEmpty()
  await expect(cards).toHaveCount(0)
  expect(await page.evaluate(url=>fetch(url).then(()=>false,()=>true),blob)).toBe(true)
  expect(await page.content()).not.toContain(marker)
  await file.setInputFiles(json())
  await expect(cards).toHaveCount(3)
  await page.reload()
  await expect(cards).toHaveCount(0)
  await check()
})

test('late file reads never override a clear or newer archive',async({page})=>{
  await page.goto('/?view=profile#private-loadout-archive')
  await page.evaluate(()=>{
    const read=File.prototype.text
    File.prototype.text=function(){
      if(this.name!=='delayed.json')return read.call(this)
      return new Promise(resolve=>{window.releaseRead=async()=>{resolve(await read.call(this))}})
    }
  })
  const input=page.locator('#private-json')
  for(const replace of [false,true]){
    await input.setInputFiles({...json(),name:'delayed.json'})
    if(replace){
      await input.setInputFiles(json({...raw,capture_date:'2026-12-19'}))
      await expect(page.locator('#private-summary')).toContainText('2026-12-19')
    }else await page.click('#private-clear')
    await page.evaluate(async()=>{await window.releaseRead();await new Promise(resolve=>requestAnimationFrame(resolve))})
    await expect(page.locator('#private-summary')).not.toContainText('2026-12-20')
    await expect(page.locator('#private-cards details')).toHaveCount(replace?3:0)
  }
})

test('FAQ reaches recruitment and drafts stay local through clipboard denial and editing',async({page,context})=>{
  const check=monitor(page,context)
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{
    value:{writeText:async()=>{throw Error('Synthetic denial')}}
  }))
  await page.goto('/occulta1337/?view=profile#community')
  await page.getByText('How do I join?',{exact:true}).press('Enter')
  await page.locator('#misfits-faq a[href="#misfits-recruit"]').press('Enter')
  await expect(page).toHaveURL(/#misfits-recruit$/)
  await expect(page.locator('#misfits-recruit a')).toHaveAttribute('href','https://discord.gg/xRrCZU8Hd')
  const url=page.url()
  const form=page.locator('#misfits-draft-form')
  for(const name of ['handle','title','description']) await form.locator('[name='+name+']').fill(marker)
  await form.locator('[name=permission]').check()
  await form.locator('[name=title]').press('Enter')
  await page.click('#misfits-draft-copy')
  const buffer=page.locator('#misfits-clipboard')
  await expect(buffer).toHaveValue(new RegExp(marker))
  await expect(buffer).toBeFocused()
  await form.locator('[name=permission]').uncheck()
  await expect(buffer).toBeHidden()
  await expect(buffer).toHaveValue('')
  await expect(page.locator('#misfits-draft-output')).toHaveValue('')
  await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{}})
  await form.locator('[name=permission]').check()
  await form.locator('[type=submit]').click()
  await page.click('#misfits-draft-copy')
  await expect(page.locator('#misfits-copy-status')).toContainText('Copied')
  await page.click('#misfits-draft-clear')
  await expect(buffer).toHaveValue('')
  await expect(page).toHaveURL(url)
  await check()
})

test('PC playbook, scaling and frame diagnostics work across screen sizes',async({page})=>{
  await page.goto('/?view=tools')
  const guide=page.locator('#pc-optimization-playbook')
  for(const title of ['NVIDIA and AMD graphics','Windows, display, VRR and HDR','Mouse, keyboard and audio'])
    await guide.getByText(title,{exact:true}).press('Enter')
  await expect(guide.locator('a[href*="nvidia.com"]').first()).toBeVisible()
  await expect(guide.locator('a[href*="amd.com"]').first()).toBeVisible()
  await expect(guide).toContainText('4.17 ms')
  await expect(guide).toContainText('not full system latency')
  await expect(guide.locator('a[href="#pc-timing-reference"]')).toBeVisible()
  for(const width of [320,390,768,1440,3440]){
    await page.setViewportSize({width,height:800})
    expect(await guide.evaluate(e=>e.scrollWidth<=e.clientWidth+2 && e.getBoundingClientRect().right<=innerWidth+1),String(width)).toBe(true)
  }
  const scale=page.locator('#pc-scale-form')
  await scale.locator('[name=native]').fill('100')
  await scale.locator('[name=reduced]').fill('125')
  await scale.locator('button').click()
  await expect(page.locator('#pc-scale-result')).toContainText('25.00%')
  for(const [input,result] of [['10,0','valid positive'],['1e309','valid positive'],['10,10','Need at least 100'],[Array(100).fill(8).join(','),'1% low FPS: 125.00']]){
    await page.fill('#frame-samples',input)
    await page.click('#frame-analyze')
    await expect(page.locator('#frame-result')).toContainText(result)
  }
})

test('candidate worker replaces 5.9.0 cache and preserves local records offline',async({page,context})=>{
  await page.goto('/migration/start.html')
  // Run the two unmodified install/activate handlers in order with real
  // CacheStorage. This avoids depending on when Chromium retires old clients.
  const audit=await page.evaluate(async()=>{
    async function stage(script){
      const events=new EventTarget()
      events.location=location
      const worker=await import(script)
      worker.bindWorker(events)
      for (const name of ['install','activate']){
        const event=new Event(name)
        const jobs=[]
        event.waitUntil=job=>jobs.push(job)
        events.dispatchEvent(event)
        if(!jobs.length)throw Error('Missing worker handler: '+name)
        await Promise.all(jobs)
      }
    }
    await stage('./previous.mjs')
    const old=await caches.open('occulta-hq-v5.9.0')
    const before=(await old.keys()).map(r=>r.url)
    const unrelated=await caches.open('other-app')
    await unrelated.put('./sentinel',new Response('preserved'))
    localStorage.setItem('occulta-journal',JSON.stringify([{map:'Example',date:'2026-12-21',result:'Other',note:'Upgrade'}]))
    localStorage.setItem('occulta-loadout-favorites-v1','["engineer-pw5a3"]')
    localStorage.setItem('occulta-fieldcraft-v1','["seats"]')
    await stage('./candidate.mjs')
    const names=await caches.keys()
    const sentinel=await caches.match('./sentinel')
    const cache=await caches.open('occulta-hq-v5.16.1')
    return {before,keys:(await cache.keys()).map(r=>r.url),names,sentinel:await sentinel?.text()}
  })
  expect(audit.before.some(k=>k.endsWith('/index.html'))).toBe(true)
  expect(audit.before.some(k=>/private-loadouts|community-hq/.test(k))).toBe(false)
  expect(audit.names).toContain('other-app')
  expect(audit.names).not.toContain('occulta-hq-v5.9.0')
  expect(audit.names).toContain('occulta-hq-v5.16.1')
  expect(audit.sentinel).toBe('preserved')
  for(const name of ['private-loadouts','community-hq','loadout-gallery','concierge-widget','weapon-lab','roze-explorer','player-stats'])expect(audit.keys.some(k=>k.endsWith('/'+name+'.mjs'))).toBe(true)

  // Separately require a real worker to take control and serve new offline pages.
  await page.goto('/migration/?view=profile')
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  await page.reload()
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.goto('/migration/?view=maps&probe=cache-check')
  const copies=await page.evaluate(async()=>{
    const cache=await caches.open('occulta-hq-v5.16.1')
    return (await cache.keys()).filter(r=>new URL(r.url).searchParams.has('view')).length
  })
  expect(copies).toBe(0)
  await context.setOffline(true)
  await page.goto('/migration/?view=profile#community')
  await expect(page.locator('#misfits-draft-tools')).toBeVisible()
  await expect(page.locator('footer')).toContainText('Website version 5.16.1')
  await expect(page.locator('#gear-xbox-one')).toHaveCount(1)
  await expect(page.getByRole('button',{name:/Favorite PW5A3/})).toHaveAttribute('aria-pressed','true')
  await page.setInputFiles('#private-json',json())
  await expect(page.locator('#private-cards details')).toHaveCount(3)
  await page.reload()
  await expect(page.locator('#private-controls')).toBeHidden()
  await expect(page.locator('#private-cards details')).toHaveCount(0)
  await page.goto('/migration/?view=strategies#tip-seats')
  await expect(page.locator('#tip-seats button')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('#tip-seats')).toContainText('capacity unverified')
  await expect(page.locator('#tip-seats')).not.toContainText(/two-seat|six seats/i)
  await expect(page.locator('#journal-list')).toContainText('Upgrade')
})

test('native upgrade retires the old worker without losing unrelated storage',async({playwright,baseURL})=>{
  const context=await playwright.chromium.launchPersistentContext('',{baseURL})
  try{
    await checkNativeUpgrade(context.pages()[0],context)
  }finally{await context.close()}
})

async function checkNativeUpgrade(page,context){
  await page.goto('/upgrade/?old')
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  await page.reload()
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/sw.js'))
  // Allow the first-run browser cache initialization to finish before seeding.
  await page.waitForTimeout(3000)
  const records={
    'hq-theme':'night','occulta-settings-notes':'Synthetic','occulta-aar':'Review',
    'occulta-strategy-reviewed-v1':'["seats"]','occulta-fieldcraft-v1':'["seats"]',
    'occulta-map-note:Operation Firestorm':'Map fixture','occulta-gear-layout':'list',
    'occulta-loadout-favorites-v1':'["engineer-pw5a3"]',
    'occulta-journal':'[{"map":"Example","date":"2026-12-21","result":"Other","note":"Upgrade"}]',
    'occulta-benchmarks-v1':'[{"name":"Fixture","fps":100}]',
    'occulta-academy-reflection-v1':'{"focus":"Practice"}'
  }
  await page.evaluate(async data=>{
    Object.assign(localStorage,data)
    await (await caches.open('other-app')).put('/sentinel',new Response('intact'))
  },records)
  expect(await page.evaluate(()=>caches.keys())).toEqual(expect.arrayContaining(['occulta-hq-v5.16.0','other-app']))
  await page.goto('/upgrade/?view=profile')
  await expect(page.locator('body')).toContainText('Previous profile')
  await page.evaluate(async()=>{await fetch('./next');await (await navigator.serviceWorker.ready).update()})
  await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting)
  // Leave the worker scope to release the last client of the old worker.
  await page.goto('about:blank')
  await expect.poll(()=>context.serviceWorkers().length).toBe(1)
  await page.goto('/upgrade/?view=profile')
  await expect(page.locator('.capture-card')).toHaveCount(41)
  await page.waitForFunction(async()=>(await navigator.serviceWorker.ready).active.state==='activated')
  await expect.poll(()=>page.evaluate(()=>caches.has('occulta-hq-v5.16.0'))).toBe(false)
  const names=await page.evaluate(()=>caches.keys())
  expect(names).not.toContain('occulta-hq-v5.16.0')
  expect(names).toContain('occulta-hq-v5.16.1')
  expect(await page.evaluate(async()=>await (await caches.match('/sentinel'))?.text())).toBe('intact')
  await context.setOffline(true)
  await page.goto('/upgrade/?view=profile&native=510#community')
  await expect(page.locator('footer')).toContainText('Website version 5.16.1')
  await expect(page.locator('#misfits-draft-tools')).toBeVisible()
  await expect(page.locator('#journal-list')).toContainText('Upgrade')
  expect(await page.evaluate(()=>({...localStorage}))).toMatchObject(records)
}

test('private screenshot gallery stays local, follows filters and links to comparison',async({page,context})=>{
  const check=monitor(page,context)
  await page.goto('/occulta1337/?view=profile#loadouts')
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  await page.reload()
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.goto('/occulta1337/?view=profile&gallery=offline#loadouts')
  await page.setInputFiles('#private-json',json())
  const buffer=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')
  await page.setInputFiles('#private-photos',[1,2].map(i=>({name:marker+i+'.png',mimeType:'image/png',buffer})))
  const shots=page.locator('#private-shots .shot-thumb')
  await expect(shots).toHaveCount(2)
  await page.fill('#hq-search',marker+'1')
  await expect(page.locator('#hq-search-results a')).toHaveCount(0)
  await page.fill('#hq-search','')
  await page.check('#private-imaged')
  const cards=page.locator('#private-cards details')
  await expect(cards).toHaveCount(2)
  await page.fill('#private-query',marker+'2')
  await expect(shots).toHaveCount(1)
  await page.fill('#private-query','')
  for(const width of [320,1440]){
    await page.setViewportSize({width,height:830})
    await shots.first().press('Enter')
    const modal=page.locator('#private-shots dialog')
    await expect(modal).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await expect(modal).toContainText(marker+'2')
    await modal.locator('img').evaluate(img=>img.decode())
    expect(await modal.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true)
    await page.keyboard.press('Escape')
    await expect(shots.first()).toBeFocused()
  }
  for(const i of [0,1]){
    await shots.nth(i).click()
    await page.locator('#private-shots').getByText('View configuration',{exact:true}).click()
    await expect(cards.nth(i).locator('summary')).toBeFocused()
    await cards.nth(i).getByRole('button',{name:'Compare',exact:true}).click()
  }
  await expect(page.locator('#private-comparison img')).toHaveCount(2)
  await cards.last().getByRole('button',{name:'Favorite',exact:true}).click()
  await page.check('#private-favorites')
  await expect(shots).toHaveCount(1)
  await page.click('#private-clear')
  await expect(shots).toHaveCount(0)
  expect(await page.content()).not.toContain(marker)
  await check()
})

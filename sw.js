const CACHE='occulta-hq-v5.16.1';const CORE=['./','./index.html','./icon.svg','./manifest.webmanifest','./assets/fieldcraft-data.mjs','./assets/fieldcraft.mjs','./assets/strategy.mjs','./assets/journal.mjs','./assets/journal-data.mjs','./banner.webp','./emblem.svg','./assets/gear/tower.svg','./assets/gear/gpu.svg','./assets/gear/board.svg','./assets/gear/ssd.svg','./assets/gear/p3.svg','./assets/gear/rocket.svg','./assets/gear/tuf.svg','./assets/gear/cloud.svg','./assets/gear/display.svg','./assets/gear/keyboard.svg','./assets/gear/mouse.svg','./assets/gear/mat.svg','./assets/gear/mmx.svg','./assets/gear/kraken.svg','./assets/gear/gamesir.svg','./assets/gear/xbox-one.webp','./assets/gear/pedal.svg','./assets/gear/desk.svg','./assets/gear/chair.svg','./assets/gear/pillow.svg','./assets/gear/rests.svg','./assets/gear/fridge.svg','./assets/gear/hilt.svg','./assets/gear/ad1-plus.svg','./assets/math.mjs','./assets/comms-data.mjs','./assets/frame-analysis.mjs','./data/weapon-catalog.json','./data/roze-builds-2.1.3.0.json','./data/map-catalog.json','./data/loadouts.json','./data/occulta-knowledge-index.json','./assets/concierge-rag.mjs','./assets/concierge-adapter.mjs','./assets/concierge-widget.mjs','./assets/weapon-lab.mjs','./assets/roze-explorer.mjs','./assets/player-stats.mjs','./assets/loadout-gallery.mjs','./assets/loadout-tools.mjs','./assets/loadouts.mjs','./assets/private-loadouts.mjs','./assets/community-hq.mjs','./assets/maps.mjs','./assets/academy-reflection.mjs','./assets/class-review.mjs','./assets/academy.mjs','./assets/benchmark.mjs','./assets/benchmark-import.mjs','./assets/pc-profiles.mjs','./assets/profile-data.mjs','./assets/timing-reference.mjs','./assets/match-review.mjs','./data/personal-loadouts.json','./assets/personal-loadouts.mjs','./assets/loadouts/capture-1.webp','./assets/loadouts/capture-2.webp','./assets/loadouts/capture-3.webp','./assets/loadouts/capture-4.webp','./assets/loadouts/capture-5.webp','./assets/loadouts/capture-6.webp','./assets/loadouts/capture-7.webp','./assets/loadouts/capture-8.webp','./assets/loadouts/capture-9.webp','./assets/loadouts/capture-10.webp','./assets/loadouts/capture-11.webp','./assets/loadouts/capture-12.webp','./assets/loadouts/capture-13.webp','./assets/loadouts/capture-14.webp','./assets/loadouts/capture-15.webp','./assets/loadouts/capture-16.webp','./assets/loadouts/capture-17.webp','./assets/loadouts/capture-18.webp','./assets/loadouts/capture-19.webp','./assets/loadouts/capture-20.webp','./assets/loadouts/capture-21.webp','./assets/loadouts/capture-22.webp','./assets/loadouts/capture-23.webp','./assets/loadouts/capture-24.webp','./assets/loadouts/capture-25.webp','./assets/loadouts/capture-26.webp','./assets/loadouts/capture-27.webp','./assets/loadouts/capture-28.webp','./assets/loadouts/capture-29.webp','./assets/loadouts/capture-30.webp','./assets/loadouts/capture-31.webp','./assets/loadouts/capture-32.webp','./assets/loadouts/capture-33.webp','./assets/loadouts/capture-34.webp','./assets/loadouts/capture-35.webp','./assets/loadouts/capture-36.webp','./assets/loadouts/capture-37.webp','./assets/loadouts/capture-38.webp','./assets/loadouts/capture-39.webp','./assets/loadouts/capture-40.webp','./assets/loadouts/capture-41.webp'];self.addEventListener('install',e=>e.waitUntil(installCore()));
async function installCore(repair=false){
  const cache=await caches.open(CACHE)
  const requests=CORE.map(url=>new Request(new URL(url,self.location.href),{cache:'reload'}))
  const existing=new Set(repair?(await cache.keys()).map(key=>key.url):[])
  const missing=requests.filter(request=>!existing.has(request.url))
  for(let i=0;i<missing.length;i+=12){
    await cache.addAll(missing.slice(i,i+12))
  }
  const stored=new Set((await cache.keys()).map(key=>key.url))
  if(requests.some(request=>!stored.has(request.url)))throw new Error('Offline installation incomplete')
}
let repairing
self.addEventListener('message',event=>{
  if(event.data?.type==='skip-waiting'&&event.data.cache===CACHE){
    self.skipWaiting()
    return
  }
  const port=event.ports[0]
  if(!port||event.data?.type!=='check-offline'||event.data.cache!==CACHE)return
  event.waitUntil((async()=>{
    try{
      if(event.data.repair){
        repairing??=installCore(true).finally(()=>{repairing=null})
        await repairing
      }
      const cache=await caches.open(CACHE)
      const urls=new Set((await cache.keys()).map(key=>key.url))
      const count=CORE.filter(path=>urls.has(new URL(path,self.location.href).href)).length
      port.postMessage({count,total:CORE.length})
    }catch{port.postMessage({error:true})}
  })())
})
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('occulta-hq-')&&k!==CACHE).map(k=>caches.delete(k))))));self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;e.respondWith(fetch(e.request,e.request.mode==='navigate'?{cache:'reload'}:undefined).then(async r=>{// The static shell reads view parameters from location, including offline.
if(e.request.mode==='navigate'&&u.search)return r;
if(r.ok&&r.type==='basic'&&new URL(r.url).origin===self.location.origin){try{const c=await caches.open(CACHE);await c.put(e.request,r.clone())}catch{}}return r}).catch(async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(e.request);if(hit)return hit;if(e.request.mode==='navigate')return await cache.match('./index.html')||Response.error();return Response.error()}))});
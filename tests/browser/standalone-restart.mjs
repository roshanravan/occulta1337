// Optional full Chromium test. Run from the repository root with node tests/browser/standalone-restart.mjs.
import {chromium,expect} from '@playwright/test'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp} from 'node:fs/promises'
const server=spawn(process.platform==='win32'?'python':'python3',['-u','-c',`from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
class H(SimpleHTTPRequestHandler):
 protocol_version='HTTP/1.1'
 def translate_path(self,path):
  return super().translate_path(path.removeprefix('/occulta1337'))
ThreadingHTTPServer.request_queue_size=128
s=ThreadingHTTPServer(('127.0.0.1',0),H)
print(s.server_port)
s.serve_forever()`],{stdio:['ignore','pipe','ignore']})
try{
const baseURL='http://127.0.0.1:'+String((await once(server.stdout,'data'))[0]).trim()
const dir=await mkdtemp('node_modules/pwa-profile-')
const url=baseURL+'/occulta1337/'
const open=(offline=false)=>chromium.launchPersistentContext(dir,{channel:'chromium',headless:true,args:offline?['--app='+url]:[]})
let c=await open()
try{
const page=c.pages()[0]
await page.goto(url,{waitUntil:'domcontentloaded'})
await page.evaluate(async()=>{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready})
console.log('installed',await page.evaluate(()=>caches.keys()))
await page.reload({waitUntil:'domcontentloaded'})
await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
await page.locator('#check-offline').click()
await expect(page.locator('#offline-status')).toContainText(/available|ready/)
if(await page.locator('#repair-offline').isVisible())await page.locator('#repair-offline').click()
await expect(page.locator('#offline-status')).toContainText('Offline files ready',{timeout:15000})
console.log('Offline status',await page.locator('#offline-status').innerText())
const audit=async pg=>console.log('Cache entries',await pg.evaluate(async()=>{const ns=await caches.keys();const n=ns.find(k=>k.startsWith('occulta-'));return [n,n?(await (await caches.open(n)).keys()).length:0,!!await caches.match('./index.html')]}))
await audit(page)
await c.close()
const exited=once(server,'exit');server.kill();await exited
c=await open(true)
for(const p of c.pages())console.log('page',p.url())
const p=c.pages().find(p=>p.url().startsWith(url))||c.pages()[0]
await p.waitForURL(url)
await expect(p.locator('footer')).toContainText('Website version')
expect(await p.evaluate(()=>matchMedia('(display-mode: standalone)').matches)).toBe(true);console.log('mode',await p.evaluate(()=>[matchMedia('(display-mode: standalone)').matches,!!navigator.serviceWorker.controller,document.querySelector('footer').innerText]))
await audit(p)
expect(await p.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true)
await p.goto(url+'?view=profile#loadouts')
await expect(p.locator('.capture-card')).toHaveCount(41)
await p.locator('.capture-card img').evaluateAll(list=>Promise.all(list.map(i=>{i.loading='eager';return i.decode()})))
console.log('decoded all 41')
}finally{await c.close()}

}finally{if(server.exitCode===null&&!server.killed)server.kill()}

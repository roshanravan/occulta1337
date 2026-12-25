import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {observations} from '../assets/personal-loadouts.mjs'
const raw=readFileSync(new URL('../data/personal-loadouts.json',import.meta.url),'utf8')
const data=JSON.parse(raw)
test('41 reviewed images contain only WebP pixel chunks',()=>{
  assert.doesNotMatch(raw,/filename|source_archive|photo_number|notes|@|https?:/i)
  const ids=observations(data).map(r=>r.id).sort((a,b)=>a-b)
  assert.deepEqual(ids,Array.from({length:41},(_,i)=>i+1))
  for(const id of ids){
    const b=readFileSync(new URL('../assets/loadouts/capture-'+id+'.webp',import.meta.url))
    assert.equal(b.toString('ascii',0,4),'RIFF')
    assert.equal(b.toString('ascii',8,12),'WEBP')
    assert.equal(b.readUInt32LE(4)+8,b.length)
    for(let i=12;i<b.length;){
      assert.ok(['VP8 ','VP8L'].includes(b.toString('ascii',i,i+4)),String(id))
      const size=b.readUInt32LE(i+4)
      i+=8+size+(size%2)
      assert.ok(i<=b.length)
    }
  }
})
test('screen values are historical and do not cross unmatched variants',()=>{
  assert.equal(data.slots.length,8)
  assert.equal(data.builds.length,33)
  assert.equal(data.builds.flatMap(b=>b.labels).length,14)
  assert.equal(data.builds.flatMap(b=>Object.values(b.stats)).length,205)
  const rows=observations(data)
  assert.equal(rows.find(r=>r.id===2).fields.MAG,0)
  assert.equal(rows.filter(r=>r.tentative).length,2)
  for(const r of rows.filter(r=>r.tentative))assert.deepEqual(r.stats,{})
  for(const id of [27,40])assert.deepEqual(rows.find(r=>r.id===id).roles,[])
})

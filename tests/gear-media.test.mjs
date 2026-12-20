import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
test('each Gear item has a unique, local, offline asset with an audit record',()=>{
  const {items}=JSON.parse(readFileSync('docs/development/GEAR_AUDIT.json','utf8'))
  const html=readFileSync('index.html','utf8')
  const sw=readFileSync('sw.js','utf8')
  assert.equal(items.length,23)
  assert.equal(new Set(items.map(i=>i.asset)).size,items.length)
  let total=0
  for(const item of items){
    assert.ok(html.includes('src="./'+item.asset+'"'))
    assert.ok(sw.includes("'./"+item.asset+"'"))
    assert.ok(item.assessment)
    total+=statSync(item.asset).size
  }
  assert.ok(total<300000)
})

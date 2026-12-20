import test from 'node:test'
import assert from 'node:assert/strict'
import {tips,guides} from '../assets/fieldcraft-data.mjs'

test('Fieldcraft IDs, evidence, references and drill coverage',()=>{
  const ids=new Set(tips.map(t=>t.id))
  assert.equal(ids.size,tips.length)
  assert.deepEqual([...new Set(tips.map(t=>t.drill))].sort(),[0,1,2,3,4,5])
  for(const t of tips){
    assert.ok(ids.has(t.related) && t.id!==t.related)
    assert.equal(new URL(guides[t.source]).hostname,'help.ea.com')
    for(const field of ['title','role','topic','level','mechanic','advice','example','mistake','status','game']) assert.ok(t[field]?.trim())
    assert.equal(new Date(t.reviewed).toISOString().slice(0,10),t.reviewed)
    assert.equal(t.patch,null)
  }
})

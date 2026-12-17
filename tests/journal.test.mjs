import test from 'node:test'
import assert from 'node:assert/strict'
import {examples, matches, parseJournal, report} from '../assets/journal-data.mjs'

const old = {date:'2026-12-16',map:'Firestorm',result:'Loss',note:'<img src=x>'}
const recent = {...old,result:'Win',next:'Review squad orders',points:'0'}

test('legacy and extended journal backups round trip',()=>{
  const rows = parseJournal(JSON.stringify([old,recent]))
  assert.deepEqual(rows,[old,recent])
  assert.match(report(recent), /Objective points — 0/)
  assert.deepEqual(matches(rows,' FIRE ','Win'),[recent])
  assert.deepEqual(matches(rows,'squad',''),[recent])
  assert.deepEqual(matches(rows,'',''),[recent,old])
  assert.equal(rows[0].result,'Loss')
})
test('reject mixed invalid backups as a unit',()=>{
  for (const extras of [{note:null},{score:'-1'},{points:'1.2'},{kd:'NaN'},{example:true},{date:5}]) {
    assert.throws(()=>parseJournal(JSON.stringify([old,{...old,...extras}])))
  }
  assert.throws(()=>parseJournal('{}'))
})
test('eight unique examples with goal, review and follow-up',()=>{
  assert.equal(new Set(examples.map(e=>e[0])).size,8)
  assert.ok(examples.every(e=>e.length===4 && e.every(Boolean)))
})

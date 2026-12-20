import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'

const {maps,combatZones}=JSON.parse(readFileSync(new URL('../data/map-catalog.json',import.meta.url)))

test('season coverage and named zones resolve to sourced maps',()=>{
  const names=new Set(maps.map(m=>m.name))
  assert.equal(names.size,maps.length)
  for(const m of maps){
    assert.ok(['Launch','1','2','3','4','5'].includes(String(m.season)),m.name)
    assert.match(m.seasonSource,/^https:\/\/www\.ea\.com\//,m.name)
    if(m.vehicleSource) assert.equal(m.vehicleSource,m.seasonSource)
  }
  for(const z of combatZones){
    assert.ok(names.has(z.map),z.name)
    assert.ok(z.source.startsWith('https://www.ea.com/'))
  }
})

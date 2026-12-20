import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../assets/math.mjs';
const cases=[['ttk',[750,5],320],['ttk',[600,1],0],['ttk',[0,5],null],['ttk',[600,1.5],null],['stk',[100,26],4],['stk',[100,0],null],['dps',[25,600],250],['frameTime',[240],1000/240],['frameTime',[0],null],['edpi',[800,.5],400],['kd',[30,10],3],['kd',[30,0],null],['kpm',[30,20],1.5],['magazine',[31,5],6],['magazine',[4,5],0],['ttk',[Infinity,5],null]];
for(const [name,args,expected] of cases)test(name+' '+args.join(','),()=>assert.equal(m[name](...args),expected));

import {analyzeFrames} from '../assets/frame-analysis.mjs';
test('constant frame duration',()=>assert.equal(analyzeFrames(Array(100).fill(5)).onePercentLow,200));
test('slow frame tail',()=>assert.equal(analyzeFrames([...Array(99).fill(5),20]).onePercentLow,50));
test('short sample',()=>assert.equal(analyzeFrames([5]).onePercentLow,null));
test('invalid frame',()=>assert.equal(analyzeFrames([0,5]),null));

import {comms} from '../assets/comms-data.mjs';
test('dictionary retains 173 entries',()=>assert.equal(comms.length,173));
test('dictionary retains ten categories',()=>assert.equal(new Set(comms.map(x=>x.c)).size,10));
test('dictionary entries have nonempty fields',()=>assert.ok(comms.every(x=>['c','t','d'].every(k=>typeof x[k]==='string'&&x[k].trim().length>0))));

import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('HTML IDs are unique',()=>{const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length)});
test('literal fragment links resolve',()=>{const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]));for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.has(m[1]),m[1])});
test('PC-first section order is preserved',()=>{const order=['utilities','comms','doctrine','loadouts'].map(id=>html.indexOf('<section id="'+id+'"'));assert.ok(order.every((n,i)=>n>=0&&(i===0||n>order[i-1])))});

import {sustainedDps,gameTravelMs} from '../assets/math.mjs';
test('sustained DPS with reload',()=>assert.equal(sustainedDps(20,600,10,1.1),100));
test('sustained DPS no reload penalty',()=>assert.equal(sustainedDps(20,600,10,0),200));
test('invalid magazine',()=>assert.equal(sustainedDps(20,600,0,1),null));
test('game travel constant speed',()=>assert.equal(gameTravelMs(100,500),200));
test('invalid game speed',()=>assert.equal(gameTravelMs(100,0),null));

import {auditCatalog} from '../assets/catalog-audit.mjs';
const catalog=JSON.parse(readFileSync(new URL('../data/weapon-catalog.json',import.meta.url),'utf8'));
test('catalog identity integrity',()=>{assert.deepEqual(auditCatalog(catalog),{errors:[],count:72,categories:9})});
test('duplicate identity rejected',()=>{assert.ok(auditCatalog({records:[catalog.records[0],catalog.records[0]]}).errors.some(x=>x.startsWith('Duplicate')))});
test('unapproved statistics rejected',()=>{assert.ok(auditCatalog({records:[{...catalog.records[0],statistics:{unverified:true}}]}).errors.length)});

import {summarizeRuns,compareRuns} from '../assets/benchmark.mjs';
test('sample benchmark deviation',()=>assert.deepEqual(summarizeRuns([99,100,101]),{mean:100,sd:1,n:3}));
test('benchmark percentage change',()=>assert.ok(Math.abs(compareRuns([100,100,100],[120,120,120]).change-20)<1e-9));
test('insufficient benchmark sample',()=>assert.equal(compareRuns([100],[120,120,120]),null));
test('invalid benchmark sample',()=>assert.equal(summarizeRuns([100,0,100]),null));

import {validateBenchmarkImport} from '../assets/benchmark-import.mjs';
test('valid benchmark backup',()=>assert.equal(validateBenchmarkImport([{name:'Run',fps:120,date:'2026-12-16T00:00:00Z'}])[0].fps,120));
test('invalid benchmark backup',()=>assert.equal(validateBenchmarkImport([{name:'Run',fps:-1,date:'2026-12-16T00:00:00Z'}]),null));
test('oversized benchmark backup',()=>assert.equal(validateBenchmarkImport(Array(1001).fill({})),null));

import {validateProfiles,profileReport} from '../assets/profile-data.mjs';
const sampleProfile={name:'PC',cpu:'CPU',gpu:'GPU',ram:'RAM',monitor:'Display',settings:'Notes'};
test('profile backup round trip',()=>assert.deepEqual(validateProfiles([sampleProfile]),[sampleProfile]));
test('duplicate profile names rejected',()=>assert.equal(validateProfiles([sampleProfile,sampleProfile]),null));
test('invalid profile field rejected',()=>assert.equal(validateProfiles([{...sampleProfile,cpu:42}]),null));
test('profile report includes settings',()=>assert.ok(profileReport(sampleProfile).includes('Settings:\nNotes')));

import {timingReference} from '../assets/timing-reference.mjs';
test('nominal PC timing intervals',()=>assert.deepEqual(timingReference(1000,240,120),{pollInterval:1,refreshInterval:1000/240,frameInterval:1000/120,meanPollWait:.5}));
test('invalid timing rates',()=>assert.equal(timingReference(0,240,120),null));

test('identity-only audit rejects invalid dates, malformed rows and unsupported numerical metadata',()=>{
 const base=catalog.records[0]
 for(const row of [null,[],{...base,identityDate:'2026-02-29'},{...base,identityDate:'2026-1-1'},
   {...base,patch:'unverified'},{...base,source:'https://example.org/'}]){
   assert.ok(auditCatalog({records:[row]}).errors.length)
 }
 assert.deepEqual(auditCatalog({records:[{...base,identityDate:'2024-02-29'}]}).errors,[])
})

test('GTFO retains the objective callout',()=>{
 const matches=comms.filter(x=>x.t==='GTFO')
 assert.equal(matches.length,1)
 assert.match(matches[0].d,/objective/i)
})

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tips } from '../assets/fieldcraft-data.mjs';
const e=JSON.parse(readFileSync(new URL('../docs/development/CP03_EVIDENCE_2026-12-21.json',import.meta.url),'utf8'));
const ids=new Set(e.sources.map(s=>s.id));
test('source identifiers and URLs unique, HTTPS, provenance present',()=>{
 assert.equal(ids.size,e.sources.length);
 assert.equal(new Set(e.sources.map(s=>s.url)).size,e.sources.length);
 for(const s of e.sources){assert.equal(new URL(s.url).protocol,'https:');assert.equal(s.accessed,'2026-12-21');assert.ok(s.game&&s.observed&&s.redistribution);assert.match(s.session,/^S1[0-7]$/);}
});
test('only explicit patch note has a build identifier',()=>{
 for(const s of e.sources) if(s.kind!=='patch_note') assert.equal(s.build,null);
 assert.equal(e.sources.find(s=>s.id==='EA08').build,'2.1.3.0');
});
test('candidates unique, linked, non-publishable and build unknown',()=>{
 assert.equal(new Set(e.candidates.map(c=>c.id)).size,e.candidates.length);
 for(const c of e.candidates){assert.ok(ids.has(c.source));assert.equal(c.publish,false);assert.equal(c.status,'candidate only');assert.equal(c.build,null);}
});
test('all ten current Fieldcraft cards audited exactly once',()=>{
 assert.deepEqual(e.existingCardAudit.map(a=>a.id).sort(),tips.map(t=>t.id).sort());
 for(const a of e.existingCardAudit){assert.ok(a.sources.every(s=>ids.has(s)));assert.equal(a.independentlyVerified,false);}
});
test('conflict gate preserved for seat counts and reported UI behavior',()=>{
 assert.equal(e.existingCardAudit.find(a=>a.id==='seats').status,'conflicting');
 for(const c of e.conflicts){assert.ok(c.sources.every(s=>ids.has(s)));assert.ok(c.next);}
 assert.equal(e.conflicts.length,3);
});
test('source classes distinguish metadata and historical/comparative leads',()=>{
 for(const k of ['official','patch_note','community_report','video_metadata','historical','comparative']) assert.ok(e.sources.some(s=>s.kind===k));
 assert.ok(e.sources.filter(s=>s.kind==='video_metadata').every(s=>s.observed.includes('No footage or transcript inspected')));
});

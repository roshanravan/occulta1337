import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzeFrames} from '../assets/frame-analysis.mjs';
import {frameTime,edpi,kpm,kd} from '../assets/math.mjs';
import {timingReference} from '../assets/timing-reference.mjs';
import {compareRuns} from '../assets/benchmark.mjs';
import {validateBenchmarkImport} from '../assets/benchmark-import.mjs';
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('240 Hz frame period, DPI, game rates and invalid numbers',()=>{
  assert.ok(Math.abs(frameTime(240)-4.166666666666667)<1e-12);
  assert.equal(edpi(800,0.5),400); assert.equal(kd(20,5),4); assert.equal(kpm(20,10),2);
  assert.equal(frameTime(0),null); assert.equal(kpm(1,Number.MIN_VALUE),null);
  assert.equal(edpi(Number.MAX_VALUE,2),null);
});
test('frame sample timing and low percentile',()=>{
  const result=analyzeFrames([...Array(99).fill(10),20]);
  assert.equal(result.count,100); assert.ok(Math.abs(result.meanMs-10.1)<1e-12);
  assert.equal(result.p99Ms,10); assert.equal(result.onePercentLow,50); assert.equal(result.slowestMs,20);
  assert.equal(analyzeFrames([10]).onePercentLow,null);
});
test('frame samples reject malformed, nonfinite and oversized input',()=>{
  for(const input of [[],[0],[-1],[NaN],[Infinity],Array(2),[Number.MIN_VALUE],Array(200001).fill(10)])assert.equal(analyzeFrames(input),null);
  assert.ok(Number.isFinite(analyzeFrames([Number.MAX_VALUE,Number.MAX_VALUE]).meanMs));
});
test('timing reference and synthetic benchmarking',()=>{
  assert.deepEqual(timingReference(1000,250,100),{pollInterval:1,refreshInterval:4,frameInterval:10,meanPollWait:.5});
  assert.equal(timingReference(0,240,120),null);
  assert.ok(Math.abs(compareRuns([118,120,122],[142,144,146]).change-20)<1e-9);
  assert.equal(compareRuns([0,1,2],[1,2,3]),null);
});
test('benchmark import rejects invalid samples',()=>{
  const sample={name:'Test',fps:120,low:90,date:'2026-12-21'};
  assert.equal(validateBenchmarkImport([sample])[0].fps,120);
  assert.equal(validateBenchmarkImport([{...sample,fps:Infinity}]),null);
});
test('HQ and PC anchors unique, existing gear and game tools retained',()=>{
  const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const id of ['community','misfits-story','misfits-rules','misfits-members','misfits-hall','misfits-expressions','misfits-gallery','misfits-recruit','misfits-faq','pc-optimization-playbook','pc-optimization-guide','gear-evidence','gallery','loadouts','comms','doctrine','training'])assert.ok(ids.includes(id),id);
  for(const m of page.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
  const section=page.slice(page.indexOf('id="gallery"'),page.indexOf('id="field-gallery"'));
  assert.equal((section.match(/<img\b/g)||[]).length,24);
  assert.match(page,/https:\/\/discord\.gg\/xRrCZU8Hd/);
});

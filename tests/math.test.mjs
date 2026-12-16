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
test('dictionary retains 172 entries',()=>assert.equal(comms.length,172));
test('dictionary retains ten categories',()=>assert.equal(new Set(comms.map(x=>x.c)).size,10));
test('dictionary entries have nonempty fields',()=>assert.ok(comms.every(x=>['c','t','d'].every(k=>typeof x[k]==='string'&&x[k].trim().length>0))));

import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../assets/math.mjs';
const cases=[['ttk',[750,5],320],['ttk',[600,1],0],['ttk',[0,5],null],['ttk',[600,1.5],null],['stk',[100,26],4],['stk',[100,0],null],['dps',[25,600],250],['frameTime',[240],1000/240],['frameTime',[0],null],['edpi',[800,.5],400],['kd',[30,10],3],['kd',[30,0],null],['kpm',[30,20],1.5],['magazine',[31,5],6],['magazine',[4,5],0],['ttk',[Infinity,5],null]];
for(const [name,args,expected] of cases)test(name+' '+args.join(','),()=>assert.equal(m[name](...args),expected));

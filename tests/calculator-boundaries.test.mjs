import test from 'node:test';
import assert from 'node:assert/strict';
import {ttk,stk,dps,frameTime,edpi,kpm,sustainedDps,gameTravelMs} from '../assets/math.mjs';
test('overflow is rejected instead of displaying Infinity',()=>{for(const result of [ttk(Number.MIN_VALUE,2),stk(100,Number.MIN_VALUE),dps(Number.MAX_VALUE,120),frameTime(Number.MIN_VALUE),edpi(Number.MAX_VALUE,2),kpm(10,Number.MIN_VALUE),sustainedDps(Number.MAX_VALUE,600,30,2),gameTravelMs(Number.MAX_VALUE,1)])assert.equal(result,null)});
test('normal PC calculator reference values remain correct',()=>{assert.equal(frameTime(240),1000/240);assert.equal(edpi(1600,0.5),800);assert.equal(kpm(30,15),2)});

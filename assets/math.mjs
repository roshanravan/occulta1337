export const positive=x=>Number.isFinite(x)&&x>0;
const finiteResult=x=>Number.isFinite(x)?x:null;
export const count=x=>Number.isSafeInteger(x)&&x>=1;
export function ttk(rpm,shots){return positive(rpm)&&count(shots)?finiteResult((shots-1)*60000/rpm):null}
export function stk(health,damage){return positive(health)&&positive(damage)?finiteResult(Math.ceil(health/damage)):null}
export function dps(damage,rpm){return positive(damage)&&positive(rpm)?finiteResult(damage*rpm/60):null}
export function frameTime(fps){return positive(fps)?finiteResult(1000/fps):null}
export function edpi(dpi,multiplier){return positive(dpi)&&positive(multiplier)?finiteResult(dpi*multiplier):null}
export function kd(k,d){return Number.isSafeInteger(k)&&k>=0&&count(d)?k/d:null}
export function kpm(k,m){return Number.isSafeInteger(k)&&k>=0&&positive(m)?finiteResult(k/m):null}
export function magazine(capacity,shots){return count(capacity)&&count(shots)?Math.floor(capacity/shots):null}

// Game simulation only: sustained cyclic damage includes one reload per magazine.
export function sustainedDps(damage,rpm,capacity,reloadSeconds){if(!positive(damage)||!positive(rpm)||!count(capacity)||!Number.isFinite(reloadSeconds)||reloadSeconds<0)return null;const cycle=(capacity-1)*60/rpm+Math.max(reloadSeconds,60/rpm);return finiteResult(capacity*damage/cycle)}
export function gameTravelMs(distance,speed){return Number.isFinite(distance)&&distance>=0&&positive(speed)?finiteResult(1000*distance/speed):null}

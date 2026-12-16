export const positive=x=>Number.isFinite(x)&&x>0;
export const count=x=>Number.isSafeInteger(x)&&x>=1;
export function ttk(rpm,shots){return positive(rpm)&&count(shots)?(shots-1)*60000/rpm:null}
export function stk(health,damage){return positive(health)&&positive(damage)?Math.ceil(health/damage):null}
export function dps(damage,rpm){return positive(damage)&&positive(rpm)?damage*rpm/60:null}
export function frameTime(fps){return positive(fps)?1000/fps:null}
export function edpi(dpi,multiplier){return positive(dpi)&&positive(multiplier)?dpi*multiplier:null}
export function kd(k,d){return Number.isSafeInteger(k)&&k>=0&&count(d)?k/d:null}
export function kpm(k,m){return Number.isSafeInteger(k)&&k>=0&&positive(m)?k/m:null}
export function magazine(capacity,shots){return count(capacity)&&count(shots)?Math.floor(capacity/shots):null}

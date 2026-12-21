export function analyzeFrames(values){
  if(!Array.isArray(values)||!values.length||values.length>200000||Array.from(values).some(x=>!Number.isFinite(x)||x<=0))return null;
  const n=values.length, sorted=[...values].sort((a,b)=>a-b);
  const meanOf=a=>a.reduce((mean,x,i)=>mean+(x-mean)/(i+1),0);
  const mean=meanOf(values),slow=meanOf(sorted.slice(-Math.ceil(n*.01)));
  const averageFps=1000/mean,onePercentLow=n>=100?1000/slow:null;
  if(!Number.isFinite(averageFps)||(onePercentLow!==null&&!Number.isFinite(onePercentLow)))return null;
  return {count:n,meanMs:mean,averageFps,p99Ms:sorted[Math.ceil(n*.99)-1],onePercentLow,slowestMs:sorted[n-1]};
}

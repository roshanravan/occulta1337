import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read=name=>readFileSync(new URL('../docs/development/'+name,import.meta.url),'utf8')
const tracker=JSON.parse(read('SESSION_TRACKER.json'))
const scope=read('APPROVED_SCOPE.md')
test('approved scope and tracker have matching counts and contiguous checkpoint assignments',()=>{
  assert.equal(tracker.approvedItems,185)
  assert.match(scope,/approved count is 185/)
  assert.equal(tracker.totalSessions,112)
  const ranges=[...scope.matchAll(/^## \d+\. (CP\d+) .+\r?\n\r?\nSessions S(\d+)(?:–S(\d+))?/gm)]
  assert.equal(ranges.length,12)
  const ids=[]
  for(const [index,[,checkpoint,first,last=first]] of ranges.entries()){
    assert.equal(checkpoint,'CP'+String(index+1).padStart(2,'0'))
    for(let n=Number(first);n<=Number(last);n++){
      assert.equal(n,ids.length+1)
      ids.push(['S'+String(n).padStart(2,'0'),checkpoint])
    }
  }
  assert.equal(ids.length,112)
  assert.deepEqual(tracker.sessions.map(s=>[s.id,s.checkpoint]),ids)
  for(const s of tracker.sessions){
    assert.ok(['pending','in_progress','completed'].includes(s.status),s.id)
    assert.ok(s.title && s.completionCriteria,s.id)
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {buildCommunityDraft,matchesExpression} from '../assets/community-hq.mjs'
const input={category:'achievement',handle:'ExampleHandle',title:'Teamwork',description:'Example fictional game entry',permission:true}
test('all nomination types remain draft only',()=>{for(const category of ['profile','achievement','gallery']){const draft=buildCommunityDraft({...input,category});assert.match(draft,/draft only/);assert.match(draft,/owner review/);assert.match(draft,/ExampleHandle/)}})
test('permission must be explicitly confirmed',()=>{for(const permission of [false,null,undefined,'true',1])assert.equal(buildCommunityDraft({...input,permission}),null)})
test('reject malformed categories, blank fields, multiline handles and oversized inputs',()=>{for(const patch of [{category:'__proto__'},{category:'unknown'},{handle:' '},{handle:'a\nb'},{title:'a\nb'},{description:'x'.repeat(801)},{title:null}])assert.equal(buildCommunityDraft({...input,...patch}),null)})
test('trim strings and preserve literal plain text',()=>{const r=buildCommunityDraft({...input,handle:'  Example  ',description:'<script>literal text</script>\r\nline'});assert.match(r,/Gaming handle: Example\n/);assert.match(r,/<script>literal text<\/script>\nline/)})
test('expression search is case insensitive and handles empty query',()=>{assert.equal(matchesExpression('Squad first','SQUAD'),true);assert.equal(matchesExpression('Squad first',' '),true);assert.equal(matchesExpression('Squad first','missing'),false)})
test('HQ anchors and controls exist; static content and invite preserved',async()=>{
  const {readFileSync}=await import('node:fs')
  const page=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const hq=page.slice(page.indexOf('<section id="community">'),page.indexOf('<section id="media">'))
  const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size)
  for(const id of ['misfits-story','misfits-rules','misfits-members','misfits-hall','misfits-expressions','misfits-gallery','misfits-recruit','misfits-faq','misfits-contribute'])assert.ok(hq.includes('id="'+id+'"'),id)
  assert.equal((hq.match(/data-misfits-quote><blockquote>/g)||[]).length,9)
  assert.match(hq,/discord\.gg\/xRrCZU8Hd/)
  assert.ok(page.includes('src="./assets/community-hq.mjs"'))
  assert.match(hq,/id="misfits-draft-tools" hidden/)
  assert.doesNotMatch(hq,/<form[^>]*action=/)
})

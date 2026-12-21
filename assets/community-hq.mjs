// Community HQ helpers. No network requests, account credentials or persistence.
export const CATEGORIES = Object.freeze({
  profile:'Member profile',
  achievement:'Hall of Fame achievement',
  gallery:'Gallery contribution'
})
export function buildCommunityDraft({category,handle,title,description,permission}){
  if(!Object.hasOwn(CATEGORIES,category)||permission!==true) return null
  const clean=(value,max)=>typeof value==='string'&&value.trim().length>0&&value.length<=max
    ?value.replace(/\r\n?/g,'\n').trim():null
  const name=clean(handle,60),heading=clean(title,100),details=clean(description,800)
  if(!name||!heading||!details||/[\r\n]/.test(name)||/[\r\n]/.test(heading))return null
  return [
    'LEGENDARY MISFITS — '+CATEGORIES[category]+' proposal',
    'Gaming handle: '+name,
    'Title: '+heading,
    'Description: '+details,
    'Permission: submitter confirms permission to share the proposed material for owner review.',
    'Status: draft only — not yet approved or published.'
  ].join('\n')
}
export function matchesExpression(text,query){
  return typeof text==='string'&&typeof query==='string'&&text.toLowerCase().includes(query.trim().toLowerCase())
}
export function initCommunity(root){
  const status=root.querySelector('#misfits-copy-status')
  const output=root.querySelector('#misfits-clipboard')
  const query=root.querySelector('#misfits-expression-search')
  const blocks=[...root.querySelectorAll('[data-misfits-quote]')]
  let copyVersion=0
  function resetCopy(){
    copyVersion++
    output.value=''
    output.hidden=true
    status.textContent=''
  }
  async function copyText(value){
    const version=++copyVersion
    output.value=value;output.hidden=false
    try{
      if(!navigator.clipboard?.writeText)throw Error()
      await navigator.clipboard.writeText(value)
      if(version!==copyVersion)return
      status.textContent='Copied to clipboard.'
    }catch{
      if(version!==copyVersion)return
      output.focus();output.select();status.textContent='Clipboard unavailable. Select and copy the text manually.'
    }
  }
  for(const quote of blocks){
    const b=document.createElement('button')
    b.type='button';b.textContent='Copy quote';b.onclick=()=>copyText(quote.querySelector('blockquote').textContent.trim())
    quote.append(b)
  }
  query.addEventListener('input',()=>{
    let count=0
    for(const q of blocks){q.hidden=!matchesExpression(q.querySelector('blockquote').textContent,query.value);if(!q.hidden)count++}
    root.querySelector('#misfits-expression-count').textContent=count+' / '+blocks.length+' expressions'
  })
  const form=root.querySelector('#misfits-draft-form'),draft=root.querySelector('#misfits-draft-output'),state=root.querySelector('#misfits-draft-status')
  form.addEventListener('submit',e=>{
    e.preventDefault()
    const fields=new FormData(form)
    const text=buildCommunityDraft({category:fields.get('category'),handle:fields.get('handle'),title:fields.get('title'),description:fields.get('description'),permission:fields.get('permission')==='on'})
    if(text===null){draft.value='';state.textContent='Complete all fields and confirm permission before preparing a draft.';return}
    draft.value=text;state.textContent='Draft prepared locally. Review before sharing manually; nothing has been sent.'
  })
  form.addEventListener('input',()=>{resetCopy();draft.value='';state.textContent=''})
  root.querySelector('#misfits-draft-copy').onclick=()=>{if(draft.value)copyText(draft.value);else state.textContent='Prepare a draft first.'}
  root.querySelector('#misfits-draft-clear').onclick=()=>{form.reset();draft.value='';resetCopy();state.textContent='Draft cleared.'}
  window.addEventListener('pagehide',()=>{form.reset();draft.value='';resetCopy();state.textContent=''})
  root.querySelector('#misfits-interactive').hidden=false
  root.querySelector('#misfits-draft-tools').hidden=false
}
if(typeof document!=='undefined'){const root=document.getElementById('community');if(root&&root.querySelector('#misfits-draft-form'))initCommunity(root)}

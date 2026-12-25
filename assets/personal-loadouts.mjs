import {gallery,comparisonPhotos} from './loadout-gallery.mjs'

const el=id=>document.getElementById('capture-'+id)
const make=(tag,text)=>{
  const node=document.createElement(tag)
  if(text!==undefined)node.textContent=text
  return node
}
const key='occulta-capture-favorites-20261220'
const statNames=['DMG','ROF','MAG','HIPFIRE','PRECISION','CONTROL','MOBILITY']

export function observations({slots,builds}) {
  const assignments=b=>slots.filter(s=>!b.tentative &&
    [s.primary,s.sidearm].includes(b.weapon+' / '+b.variant))
  return [
    ...slots.map(s=>({...s,title:s.role+' '+s.slot+' · '+s.primary,roles:[s.role],
      fields:{'Class slot':s.role+' '+s.slot,'Training path':s.path,Primary:s.primary,
        Secondary:s.sidearm,'Gadget 1':s.gadgets[0],'Gadget 2':s.gadgets[1],
        Throwable:s.throwable,Melee:s.melee}})),
    ...builds.map(b=>{
      const matches=assignments(b)
      return {...b,title:(b.tentative?'Tentative · ':'')+b.weapon+' / '+b.variant,
        roles:matches.map(s=>s.role),
        fields:{
          'Class slot':matches.map(s=>s.role+' '+s.slot).join(', ')||'No exact variant match',
          'Screen label':b.equipped===null?'Unreadable':b.equipped?'Equipped at capture':'Equip option',
          'Badge level':b.badge??'Unreadable',
          'Visible attachments':b.labels.join(', ')||'No readable labels',
          ...Object.fromEntries(statNames.map(k=>[k,b.stats[k]??'Unreadable']))
        }}
    })
  ]
}

function renderComparison(selected) {
  const panel=el('compare')
  panel.replaceChildren()
  const rows=[...selected.values()]
  if(!rows.length)return
  const table=make('table')
  table.createCaption().textContent=rows.length===1?'Choose one more capture to compare':'At capture · 20 December 2026'
  const head=table.createTHead().insertRow()
  for(const name of ['Field',...rows.map(x=>x.title)]){
    const th=make('th',name)
    th.scope='col'
    head.append(th)
  }
  const body=table.createTBody()
  comparisonPhotos(table,rows.map(r=>[r]))
  for(const label of new Set(rows.flatMap(r=>Object.keys(r.fields)))){
    const row=body.insertRow()
    const th=make('th',label)
    th.scope='row'
    row.append(th)
    for(const r of rows)row.insertCell().textContent=r.fields[label]??'—'
  }
  panel.append(table)
}

function init(data){
  const records=observations(data)
  const favorites=new Set(),selected=new Map()
  let persistent=true
  try {
    const saved=JSON.parse(localStorage.getItem(key)||'[]')
    for(const id of saved)if(records.some(r=>r.id===id))favorites.add(id)
  }catch{persistent=false}
  const show=gallery(el('gallery'),(item,thumb)=>{
    const card=make('div')
    card.className='capture-card'
    const bar=make('div')
    const toggle=(name,active,action)=>{
      const btn=make('button',name)
      btn.type='button'
      btn.setAttribute('aria-label',name+' capture '+item.id+' · '+item.title)
      btn.setAttribute('aria-pressed',String(active))
      btn.onclick=action
      bar.append(btn)
      return btn
    }
    const star=toggle('Save',favorites.has(item.id),()=>{
      if(favorites.has(item.id))favorites.delete(item.id)
      else favorites.add(item.id)
      try{if(persistent)localStorage.setItem(key,JSON.stringify([...favorites]))}catch{persistent=false}
      star.setAttribute('aria-pressed',String(favorites.has(item.id)))
      if(el('saved').checked){render();el('saved').focus()}else update()
    })
    const compare=toggle('Compare',selected.has(item.id),()=>{
      if(selected.has(item.id))selected.delete(item.id)
      else if(selected.size<2)selected.set(item.id,item)
      else {el('status').textContent='Remove one of the two selected captures first.';return}
      compare.setAttribute('aria-pressed',String(selected.has(item.id)))
      link.hidden=!selected.has(item.id)
      update()
    })
    compare.dataset.capture=item.id
    const link=make('a','View comparison')
    link.href='#capture-compare'
    link.hidden=!selected.has(item.id)
    card.append(thumb,bar,link,item.details)
    return card
  })
  for(const r of records){
    r.src=new URL('../assets/loadouts/capture-'+r.id+'.webp',import.meta.url).href
    r.alt='Battlefield 6 '+(r.slot?'class loadout':'weapon customization')+' · '+r.title
    r.details=make('details')
    const list=make('dl')
    for(const [label,value] of Object.entries(r.fields))list.append(make('dt',label),make('dd',value))
    r.details.append(make('summary',r.slot?'Class equipment':'Attachments & stats'),list)
    r.search=[r.title,...Object.values(r.fields)].join(' ').toLowerCase()
  }
  function update(){
    renderComparison(selected)
    el('reset-compare').hidden=!selected.size
    el('status').textContent=el('gallery').querySelectorAll('.capture-card').length+' of '+records.length+
      ' captures · '+favorites.size+' saved · '+selected.size+' of 2 selected'+(persistent?'':' · Session only')
  }
  function render(){
    const terms=el('query').value.trim().toLowerCase().split(/\s+/)
    const kind=el('type').value
    const filtered=records.filter(r=>terms.every(t=>r.search.includes(t))&&
      (!el('class').value||r.roles.includes(el('class').value))&&
      (!el('saved').checked||favorites.has(r.id))&&
      (!kind||(kind==='slots'&&r.slot)||(kind==='builds'&&!r.slot)||
       (kind==='equipped'&&r.equipped===true)||(kind==='labels'&&r.labels?.length)||(kind==='tentative'&&r.tentative)))
    show(filtered)
    update()
  }
  el('reset-compare').onclick=()=>{
    selected.clear()
    el('gallery').querySelectorAll('a').forEach(a=>a.hidden=true)
    el('gallery').querySelectorAll('[data-capture]').forEach(b=>b.setAttribute('aria-pressed','false'))
    update()
    el('query').focus()
  }
  el('clear').onclick=()=>{
    el('query').value=el('type').value=el('class').value=''
    el('saved').checked=false
    render()
  }
  el('query').oninput=render
  for(const id of ['type','class','saved'])el(id).onchange=render
  render()
  el('filters').hidden=false
}

if(typeof document!=='undefined'){
  fetch(new URL('../data/personal-loadouts.json',import.meta.url))
    .then(response=>response.json()).then(init)
    .catch(()=>{el('status').textContent='Capture archive unavailable. Reconnect and reload to refresh the offline copy.'})
}

import {gallery,comparisonPhotos} from './loadout-gallery.mjs'
const el = id => document.getElementById('archive-' + id)
const key = 'occulta-loadout-favorites-v1'

function value(data) {
  if (!Array.isArray(data)) return data || 'Not recorded'
  return data.map(item => typeof item === 'string' ? item :
    Object.entries(item).map(([k,v])=>k+' '+v).join(' · ')).join(', ') || 'Not recorded'
}

function compare(selected) {
  const panel = el('compare')
  panel.replaceChildren()
  if (!selected.size) return
  const table = document.createElement('table')
  table.createCaption().textContent = selected.size===1 ? 'Select another setup to compare' : 'Archived configurations'
  const add = (tag,row,text,scope) => {
    const cell = document.createElement(tag)
    if (scope) cell.scope = scope
    cell.textContent = text
    row.append(cell)
  }
  const header = table.createTHead().insertRow()
  add('th',header,'Setup','col')
  for (const item of selected.values()) add('th',header,item.name,'col')
  const body = table.createTBody()
  for (const [field,label] of Object.entries({
    role:'Class',primary:'Primary',secondary:'Secondary',gadgets:'Gadgets',attachments:'Attachments',
    displayedStats:'Recorded stats',mastery:'Mastery history',captureDate:'Captured',notes:'Play style'
  })) {
    const row=body.insertRow()
    add('th',row,label,'row')
    for(const item of selected.values()) add('td',row,value(item[field]))
  }
  const clear=document.createElement('button')
  clear.textContent='Clear comparison'
  clear.onclick=()=>{
    selected.clear()
    document.querySelectorAll('#loadouts [data-compare]').forEach(b=>b.setAttribute('aria-pressed','false'))
    panel.replaceChildren()
    el('status').textContent='Comparison cleared.'
    el('only').focus()
  }
  comparisonPhotos(table,[...selected.values()].map(x=>x.shots))
  panel.append(table,clear)
}

export function captureDay(value) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)) return ''
  const date=new Date(value+'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10)===value ? value : ''
}

function timeline(entries) {
  const events=el('events')
  events.replaceChildren()
  if(!entries.length){
    events.textContent='No archived configurations match these filters.'
    return
  }
  const groups=new Map()
  for(const entry of entries){
    const day=captureDay(entry.item.captureDate)
    if(!groups.has(day))groups.set(day,[])
    groups.get(day).push(entry)
  }
  for(const day of [...groups.keys()].sort().reverse()){
    const heading=document.createElement('h4')
    heading.textContent=day || 'Date unknown'
    const list=document.createElement('ol')
    for(const {item,role,details} of groups.get(day)){
      const li=document.createElement('li')
      const button=document.createElement('button')
      button.type='button'
      button.textContent=[role,item.primary,item.name].filter(Boolean).join(' · ')
      button.onclick=()=>{
        details.open=true
        details.querySelector('summary').focus()
        details.scrollIntoView({block:'center'})
      }
      const note=document.createElement('small')
      note.textContent=[item.status,item.mastery].filter(Boolean).join(' · ') || 'Archived configuration'
      li.append(button,note)
      list.append(li)
    }
    events.append(heading,list)
  }
}

export function enableArchive(classes,grid,render) {
  const favorites = new Set()
  const selected = new Map()
  let writable = true
  try {
    const stored=JSON.parse(localStorage.getItem(key) ?? '[]')
    if (!Array.isArray(stored) || !stored.every(id=>typeof id==='string')) throw Error()
    stored.forEach(id=>favorites.add(id))
  } catch { writable=false }
  const only=el('only')
  const entries=[]
  const showShots=gallery(el('shots'))
  function update() {
    render()
    const filtered=only.getAttribute('aria-pressed')==='true'
    const query=document.getElementById('loadout-search').value.trim().toLowerCase()
    for (const {card,details,id,star,search} of entries) {
      star.setAttribute('aria-pressed',String(favorites.has(id)))
      details.hidden=(filtered && !favorites.has(id)) || !search.includes(query)
    }
    for(const card of grid.children) {
      if ((filtered || (query && entries.some(x=>x.card===card))) && !entries.some(x=>x.card===card && !x.details.hidden)) card.hidden=true
    }
    const visible=entries.filter(x=>!x.card.hidden&&!x.details.hidden)
    timeline(visible)
    showShots(visible.flatMap(x=>x.shots))
    document.getElementById('loadout-count').textContent =
      [...grid.children].filter(c=>!c.hidden).length+' / '+grid.children.length+' class cards'
    el('status').textContent=entries.filter(e=>favorites.has(e.id)).length+' favorites • '+selected.size+
      ' of 2 selected'+(writable?'':' • Favorites available for this tab only.')
  }
  classes.forEach((group,index)=>{
    const card=grid.children[index]
    const panels=card.querySelectorAll('details')
    group.configs.forEach((item,i)=>{
      const id=item.id || group.class+'/'+item.name
      const details=panels[i]
      const bar=document.createElement('div')
      bar.className='hq-controls'
      const button = label=>{
        const b=document.createElement('button')
        b.type='button'
        b.textContent=label
        b.setAttribute('aria-label',label+' '+item.primary)
        b.setAttribute('aria-pressed','false')
        bar.append(b)
        return b
      }
      const star=button('Favorite')
      const toggle=button('Compare')
      toggle.dataset.compare=id
      const shots=[...details.querySelectorAll('img')].map(img=>({
        src:img.src,alt:img.alt,title:group.class+' / '+item.name,details
      }))
      const search=[group.class,group.role,details.textContent].join(' ').toLowerCase()
      entries.push({card,details,id,star,shots,search,item,role:group.class})
      star.onclick=()=>{
        if(favorites.has(id)) favorites.delete(id)
        else favorites.add(id)
        if(writable) {
          try { localStorage.setItem(key,JSON.stringify([...favorites])) }
          catch { writable=false }
        }
        update()
        if(details.hidden) only.focus()
      }
      toggle.onclick=()=>{
        if(selected.has(id)) selected.delete(id)
        else if(selected.size<2) selected.set(id,{...item,role:group.class,shots})
        else {
          el('status').textContent='Remove a setup before adding another.'
          return
        }
        toggle.setAttribute('aria-pressed',String(selected.has(id)))
        compare(selected)
        update()
      }
      if(item.mastery) {
        const note=document.createElement('p')
        note.textContent='Historical mastery — '+item.mastery
        details.append(note)
      }
      details.append(bar)
    })
  })
  only.onclick=()=>{
    only.setAttribute('aria-pressed',String(only.getAttribute('aria-pressed')!=='true'))
    update()
  }
  document.getElementById('loadout-search').addEventListener('input',update)
  document.getElementById('loadout-class').addEventListener('change',update)
  document.getElementById('loadout-clear').addEventListener('click',()=>{
    only.setAttribute('aria-pressed','false')
    update()
  })
  el('tools').hidden=false
  update()
}

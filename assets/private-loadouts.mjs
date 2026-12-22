import {gallery,comparisonPhotos} from './loadout-gallery.mjs'
// Owner-supplied Battlefield 6 game screenshots. No network transmission or persistence.
const CLASSES = ['Assault','Engineer','Support','Recon']
const STATS = ['DMG','ROF','MAG','HIPFIRE','PRECISION','CONTROL','MOBILITY']
export const MAX_JSON_BYTES = 1024*1024
export const MAX_PHOTOS = 200
const text = (s,max=300) => typeof s==='string' && s.length>0 && s.length<=max && s.trim().length>0
const nullableText = (s,max=300) => s===null || text(s,max)
const integer = (n, min=0,max=1000000) => Number.isSafeInteger(n)&&n>=min&&n<=max
const nullableInteger = n => n===null||integer(n)
const validDate = s => typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s
const list = (a,max=30) => Array.isArray(a)&&a.length<=max&&a.every(x=>text(x,300))
const fileName = s => typeof s==='string'&&s.length<=180&&/^[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(s)
const fail = () => {throw new Error('Invalid or unsupported private screenshot archive.')}

export function validatePrivateLoadouts(raw) {
  if(!raw || raw.schema_version!==1 || raw.project!=='OCCULTA1337' || !validDate(raw.capture_date) ||
     !integer(raw.source_photo_count,1,MAX_PHOTOS) || !Array.isArray(raw.class_loadouts) ||
     !Array.isArray(raw.customization_screens) || raw.class_loadouts.length>12 ||
     raw.class_loadouts.length+raw.customization_screens.length!==raw.source_photo_count) fail()
  const ids=new Set(), names=new Set(), slots=new Set()
  function source(s) {
    if(!s||!integer(s.photo_number,1,raw.source_photo_count)||!fileName(s.filename)||ids.has(s.photo_number)||names.has(s.filename))fail()
    ids.add(s.photo_number);names.add(s.filename)
    return {photo_number:s.photo_number,filename:s.filename}
  }
  function variant(v) {
    if(!v||!text(v.name)||!text(v.variant))fail()
    return {name:v.name,variant:v.variant}
  }
  const classes=raw.class_loadouts.map(c=>{
    if(!c||!CLASSES.includes(c.class_name)||!integer(c.slot,1,3)||!['faction','training_path','gadget_1','gadget_2','throwable','melee'].every(k=>text(c[k])))fail()
    const key=c.class_name+'/'+c.slot
    if(slots.has(key))fail()
    slots.add(key)
    return {source:source(c.source),class_name:c.class_name,slot:c.slot,faction:c.faction,training_path:c.training_path,
      primary:variant(c.primary),secondary:variant(c.secondary),gadget_1:c.gadget_1,gadget_2:c.gadget_2,throwable:c.throwable,melee:c.melee}
  })
  const builds=raw.customization_screens.map(b=>{
    if(!b||!text(b.weapon)||!text(b.variant)||!['readable','tentative'].includes(b.identity_confidence)||
      !nullableInteger(b.displayed_badge_level)||!b.game_stats||!STATS.every(k=>nullableInteger(b.game_stats[k]))||
      !(b.unlabeled_icon_values_left_to_right===null||list(b.unlabeled_icon_values_left_to_right,10))||
      ![true,false,null].includes(b.equipped_label)||!list(b.visible_attachment_labels)||
      b.attachment_list_complete!==false||!nullableText(b.notes,2000))fail()
    return {source:source(b.source),weapon:b.weapon,variant:b.variant,identity_confidence:b.identity_confidence,
      displayed_badge_level:b.displayed_badge_level,game_stats:Object.fromEntries(STATS.map(k=>[k,b.game_stats[k]])),
      unlabeled_icon_values_left_to_right:b.unlabeled_icon_values_left_to_right,equipped_label:b.equipped_label,
      visible_attachment_labels:[...b.visible_attachment_labels],attachment_list_complete:false,notes:b.notes}
  })
  if(ids.size!==raw.source_photo_count)fail()
  return {capture_date:raw.capture_date,source_photo_count:raw.source_photo_count,
    class_loadouts:classes,customization_screens:builds,
    missing_class_slots:Object.fromEntries(CLASSES.map(c=>[c,[1,2,3].filter(n=>!slots.has(c+'/'+n))]))}
}

export function archiveRecords(archive) {
  const asName=v=>v.name+' — '+v.variant
  return [
    ...archive.class_loadouts.map(c=>({id:'photo-'+c.source.photo_number,kind:'class',title:c.class_name+' / Slot '+c.slot,
      className:c.class_name,source:c.source,fields:[
        ['Primary',asName(c.primary)],['Secondary',asName(c.secondary)],['Training path',c.training_path],
        ['Faction',c.faction],['Gadget 1',c.gadget_1],['Gadget 2',c.gadget_2],['Throwable',c.throwable],['Melee',c.melee]]})),
    ...archive.customization_screens.map(b=>({id:'photo-'+b.source.photo_number,kind:'customization',title:b.weapon+' — '+b.variant,
      confidence:b.identity_confidence,source:b.source,fields:[
        ['Identity',b.identity_confidence==='tentative'?'Tentative — requires clearer photo':'Readable'],
        ['Displayed progression',b.displayed_badge_level],...STATS.map(k=>[k,b.game_stats[k]]),
        ['Equipped label',b.equipped_label===null?null:b.equipped_label?'Equipped shown':'Equip shown'],
        ['Visible attachment labels',b.visible_attachment_labels.join(', ')||null],
        ['Attachment coverage','Incomplete — icons alone do not establish names'],
        ['Unlabeled icon values',b.unlabeled_icon_values_left_to_right?.join(' · ')||null],
        ['Evidence notes',b.notes]]}))
  ]
}

export function filterRecords(records,{query='',kind='',favoritesOnly=false,favorites=new Set()}={}) {
  const q=query.trim().toLowerCase()
  return records.filter(r=>(!kind||kind===r.kind||kind===r.className)&&(!favoritesOnly||favorites.has(r.id))&&
    (!q||[r.title,r.source.filename,...r.fields.flat()].join(' ').toLowerCase().includes(q)))
}

export function matchingPhotos(records,files) {
  const valid=new Set(records.map(r=>r.source.filename)), matched=new Map()
  for(const f of files) if(valid.has(f.name)&&!matched.has(f.name)&&
    f.type==='image/'+f.name.split('.').pop().toLowerCase().replace(/^jpg$/,'jpeg')&&f.size>0&&f.size<=15*1024*1024)matched.set(f.name,f)
  return matched
}

const node = (tag,value) => {const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);return n}
const display = v => v===null||v===undefined?'Not recorded':String(v)
export function initPrivateArchive(root) {
  const $=id=>root.querySelector('#private-'+id)
  let archive=null,records=[],photos=new Map(),favorites=new Set(),selected=new Set(),generation=0
  const showShots=gallery($('shots'))
  const shotsFor=r=>photos.has(r.source.filename)?[{
    src:photos.get(r.source.filename),title:r.title,alt:'Owner-selected game photograph for '+r.title
  }]:[]
  const resetPhotos=()=>{showShots([]);for(const u of photos.values())URL.revokeObjectURL(u);photos.clear()}
  const reset=()=>{resetPhotos();archive=null;records=[];favorites.clear();selected.clear();$('json').value='';$('photos').value='';$('controls').hidden=true;$('cards').replaceChildren();$('comparison').replaceChildren();$('summary').textContent='';$('missing').textContent='';$('query').value='';$('kind').value='';$('favorites').checked=false;$('imaged').checked=false}
  const button=(label,action,pressed)=>{const b=node('button',label);b.type='button';if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));b.onclick=action;return b}
  function compare(){
    const panel=$('comparison');panel.replaceChildren()
    const picked=records.filter(r=>selected.has(r.id))
    if(!picked.length)return
    panel.append(node('h4','Private comparison'))
    const table=node('table'),caption=node('caption',picked.length===1?'Select another record to compare':'Screenshot observations — not live statistics')
    table.append(caption)
    const row=table.createTHead().insertRow()
    const head=node('th','Field');head.scope='col';row.append(head)
    picked.forEach(r=>{const h=node('th',r.title);h.scope='col';row.append(h)})
    const fields=[...new Set(picked.flatMap(r=>r.fields.map(x=>x[0])))]
    const body=table.createTBody()
    for(const k of fields){const tr=body.insertRow(),h=node('th',k);h.scope='row';tr.append(h);picked.forEach(r=>tr.append(node('td',display(r.fields.find(x=>x[0]===k)?.[1]))))}
    comparisonPhotos(table,picked.map(shotsFor))
    panel.append(table,button('Clear comparison',()=>{selected.clear();render()}))
  }
  function render(){
    if(!archive)return
    const current=filterRecords(records,{query:$('query').value,kind:$('kind').value,favoritesOnly:$('favorites').checked,favorites}).filter(r=>!$('imaged').checked||photos.has(r.source.filename))
    $('summary').textContent=archive.capture_date+' • '+archive.source_photo_count+' indexed photos • '+current.length+' / '+records.length+' records • '+photos.size+' local images selected.'
    const missing=Object.entries(archive.missing_class_slots).filter(([,n])=>n.length).map(([c,n])=>c+': '+n.join(', ')).join(' | ')
    $('missing').textContent=missing?'Class slots not photographed: '+missing:'All 12 class slots photographed.'
    const cards=current.map(r=>{
      const d=node('details');d.className='card'
      d.append(node('summary',r.title),node('p','Photo '+r.source.photo_number+' — '+r.source.filename))
      const dl=node('dl');for(const [k,v] of r.fields)dl.append(node('dt',k),node('dd',display(v)));d.append(dl)
      if(photos.has(r.source.filename)){const img=node('img');img.src=photos.get(r.source.filename);img.alt='Owner-selected game photograph for '+r.title;img.loading='lazy';img.decoding='async';d.append(img)}
      const star=button(favorites.has(r.id)?'Remove favorite':'Favorite',()=>{if(favorites.has(r.id))favorites.delete(r.id);else favorites.add(r.id);render();const next=$('cards').querySelector('[data-private-id="'+r.id+'"]');if(next){next.open=true;next.querySelector('button').focus()}else $('favorites').focus()},favorites.has(r.id))
      const cmp=button(selected.has(r.id)?'Remove comparison':'Compare',()=>{if(selected.has(r.id))selected.delete(r.id);else if(selected.size<2)selected.add(r.id);else{$('status').textContent='Remove a selection before comparing another record.';return}render();const next=$('cards').querySelector('[data-private-id="'+r.id+'"]');if(next){next.open=true;next.querySelectorAll('button')[1].focus()}},selected.has(r.id))
      d.dataset.privateId=r.id;d.append(star,cmp);return d
    })
    $('cards').replaceChildren(...cards)
    showShots(current.flatMap((r,i)=>shotsFor(r).map(item=>({...item,details:cards[i]}))))
    compare()
  }
  $('json').addEventListener('change',async()=>{
    const file=$('json').files[0];if(!file)return
    const token=++generation
    try {
      $('json').value=''
      if(file.size>MAX_JSON_BYTES || !/\.json$/i.test(file.name) ||
        (file.type && file.type!=='application/json'))fail()
      const data=validatePrivateLoadouts(JSON.parse(await file.text()))
      if(token!==generation)return
      reset();archive=data;records=archiveRecords(archive);$('controls').hidden=false
      $('status').textContent='Archive loaded locally. No data has been uploaded or saved by this page.';render()
    }catch{if(token===generation)$('status').textContent='Could not read archive. Existing records have been preserved.'}
  })
  $('photos').addEventListener('change',()=>{
    if(!archive)return
    resetPhotos()
    for(const [name,file] of matchingPhotos(records,$('photos').files))photos.set(name,URL.createObjectURL(file))
    $('photos').value=''
    render()
    $('status').textContent='Only selected, matching local images are displayed. Unmatched files were ignored.'
  })
  $('imaged').addEventListener('change',render)
  $('query').addEventListener('input',render);$('kind').addEventListener('change',render);$('favorites').addEventListener('change',render)
  window.addEventListener('pagehide',()=>{generation++;reset();$('status').textContent=''})
  $('clear').onclick=()=>{generation++;reset();$('status').textContent='Private archive cleared from this page.'}
}
if(typeof document!=='undefined'){const root=document.getElementById('private-loadout-archive');if(root)initPrivateArchive(root)}

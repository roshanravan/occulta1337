import {tips} from './fieldcraft-data.mjs'

function vehicleTypes(map) {
  if (map.vehicles === null) return map.vehicleNote?.includes('every vehicle type') ? ['ground','air'] : ['unknown']
  if (!map.vehicles.length) return ['infantry']
  const labels = map.vehicles.join(' ')
  const groups = []
  if (/tank|ground vehicle/i.test(labels)) groups.push('ground')
  if (/jet|helicopter|air vehicle/i.test(labels)) groups.push('air')
  return groups
}

function addPractice(card, map, zones, groups) {
  const guide = document.createElement('details')
  const title = document.createElement('summary')
  title.textContent = 'Zones and Fieldcraft'
  guide.append(title)
  const related = new Set()
  for (const zone of zones) {
    const row = document.createElement('p')
    const source = document.createElement('a')
    source.href = zone.source
    source.textContent = zone.name
    row.append(source, ' • ' + (zone.mode || 'Mode unverified'))
    guide.append(row)
    if (zone.mode?.includes('Conquest')) related.add('capture')
  }
  if (!zones.length) {
    const row = document.createElement('p')
    row.textContent = 'No named launch zone recorded for this map.'
    guide.append(row)
  }
  if (map.modeCoverage?.includes('Rush')) related.add('rush')
  if (groups.includes('ground')) related.add('repair')
  if (map.vehicles?.some(v=>/helicopter/i.test(v))) related.add('air')
  if (groups.includes('infantry')) related.add('revive')
  if (!related.size) related.add('spot')
  const prompt = document.createElement('p')
  prompt.textContent = 'Suggested drills for your next round. Check the selected mode first.'
  guide.append(prompt)
  for (const id of related) {
    const link = document.createElement('a')
    link.href = '?view=strategies#tip-' + id
    link.textContent = tips.find(t=>t.id===id).title
    link.style.cssText = 'display:block;min-height:44px;padding-block:10px'
    guide.append(link)
  }
  card.append(guide)
}
const q=document.getElementById('map-search'),t=document.getElementById('map-terrain'),grid=document.getElementById('map-cards'),status=document.getElementById('map-count');
try{const response=await fetch(new URL('../data/map-catalog.json',import.meta.url));if(!response.ok)throw Error('catalog unavailable');const {maps,redsec=[],combatZones=[]}=await response.json();const zoneGrid=document.getElementById('zone-cards'),zoneSearch=document.getElementById('zone-search');if(zoneGrid&&zoneSearch){for(const z of combatZones){const c=document.createElement('article');c.className='card';const h=document.createElement('h3');h.textContent=z.name;const p=document.createElement('p');p.textContent=z.map+' · '+(z.mode||'Mode not verified');const a=document.createElement('a');a.href=z.source;a.textContent='Source';c.append(h,p,a);zoneGrid.append(c)}zoneSearch.addEventListener('input',()=>{for(const c of zoneGrid.children)c.hidden=!c.textContent.toLowerCase().includes(zoneSearch.value.toLowerCase())})}for(const item of redsec){const c=document.createElement('article');c.className='card';const h=document.createElement('h3');h.textContent=item.name;const p=document.createElement('p');p.textContent=item.description;const a=document.createElement('a');a.href=item.source;a.textContent='Official source';c.append(h,p,a);document.getElementById('redsec-cards').append(c)}const cards=[],notes=new Map();
const vehicleFilter = document.getElementById('map-vehicles')
const modeFilter = document.getElementById('map-zone-mode')
const modes = zones => zones.flatMap(z => z.mode ? z.mode.split(' / ') : [])
for (const value of [...new Set(modes(combatZones))].sort()) modeFilter.add(new Option(value))
for(const m of maps){const c=document.createElement('article');c.className='card';c.dataset.terrain=m.terrain;
const zones = combatZones.filter(z=>z.map===m.name)
const groups = vehicleTypes(m)
c.dataset.groups = groups.join('|')
c.dataset.modes = modes(zones).join('|')
c.dataset.season=String(m.season??'unknown');c.dataset.image=m.image?'yes':'no';const h=document.createElement('h3');h.textContent=m.name;const p=document.createElement('p');p.textContent=m.terrain+' · '+m.description;const link=document.createElement('a');link.href=m.source;link.textContent='Official map directory';const details=document.createElement('details'),summary=document.createElement('summary'),a=document.createElement('textarea');summary.textContent='Personal map notes';a.setAttribute('aria-label','Notes for '+m.name);a.rows=3;a.style.width='100%';const k='occulta-map-note:'+m.name;notes.set(m.name,a);a.maxLength=10000;const feedback=document.createElement('span')
feedback.setAttribute('role','status')
feedback.id='map-note-state-'+notes.size
a.setAttribute('aria-describedby',feedback.id)
function report(message){
  if(feedback.textContent!==message)feedback.textContent=message
}
try{a.value=localStorage.getItem(k)||''}
catch{report('Cannot read saved notes. Check browser storage before editing.')}
a.addEventListener('input',()=>{
  try{
    localStorage.setItem(k,a.value)
    report('Saved locally.')
  }catch{
    report('Not saved. Copy this draft before leaving or export your map notes.')
  }
})
details.append(summary,a,feedback)
c.append(h);if(m.image){const a=document.createElement('a');a.href=m.image;a.target='_blank';a.rel='noopener noreferrer';const img=document.createElement('img');img.alt=m.name+' official game screenshot';img.loading='lazy';img.referrerPolicy='no-referrer';img.style.cssText='width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:4px';img.addEventListener('error',()=>{img.hidden=true;a.textContent='Open official image externally'});img.src=m.image;a.append(img);c.append(a);const credit=document.createElement('p');credit.className='small';credit.textContent=m.imageCredit;c.append(credit)}c.append(p);const profile=document.createElement('details');const title=document.createElement('summary');title.textContent='Map profile';profile.append(title);for(const [label,value] of [['Launch theater',m.launchTheater??'Post-launch map or not documented'],['Season',m.season??'Not yet verified'],['Revision',m.revision?.description??'Not yet documented'],['Gameplay practice',m.practice?.focus||m.playNotes||'No editorial notes yet'],['Practice metrics',m.practice?.metrics.join(', ')||'Not specified'],['Environment',m.environment],['Gameplay character',m.gameplay],['Vehicles mentioned by EA',m.vehicleNote|| (m.vehicles===null?'Not specified':m.vehicles.length?m.vehicles.join(', '):'Infantry only')],['Mode coverage',m.modeCoverage||'Mode-specific layouts not verified']]){const line=document.createElement('p');line.textContent=label+': '+value;profile.append(line)}for(const [label,url] of [['Launch theater source',m.launchTheaterSource],[m.vehicleSource?'Season, vehicle and mode source':'Season source',m.seasonSource],['Mode source',m.modeSource!==m.seasonSource ? m.modeSource : null],['Revision source',m.revision?.source]]){if(url){const a=document.createElement('a');a.href=url;a.textContent=label;profile.append(a,document.createElement('br'))}}c.append(profile,link,details);addPractice(c,m,zones,groups);if(m.overhead?.url){const layout=document.createElement('details');const heading=document.createElement('summary');heading.textContent='Historical overhead layout';const note=document.createElement('p');note.textContent='EA launch reference, October 2025. Current layouts may differ. Image delivery is not verified.';const a=document.createElement('a');a.href=m.overhead.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open overhead image';const source=document.createElement('a');source.href=m.overhead.source;source.textContent='EA guide (fallback)';layout.append(heading,note,a,document.createElement('br'),source);c.append(layout)}if(m.name==='Operation Firestorm'){const f=document.createElement('a');f.href='./#field-gallery';f.textContent='Legendary Misfits field gallery';c.append(document.createElement('br'),f)}grid.append(c);cards.push(c)}const season=document.getElementById('map-season'),imageFilter=document.getElementById('map-image-filter');function filter(){let n=0;for(const c of cards){c.hidden=!((!vehicleFilter.value||c.dataset.groups.split("|").includes(vehicleFilter.value))&&(!modeFilter.value||c.dataset.modes.split("|").includes(modeFilter.value))&&c.textContent.toLowerCase().includes(q.value.toLowerCase())&&(!t.value||c.dataset.terrain===t.value)&&(!season.value||c.dataset.season===season.value)&&(!imageFilter.value||c.dataset.image===imageFilter.value));if(!c.hidden)n++}status.textContent=n+' maps'}q.addEventListener('input',filter);t.addEventListener('change',filter);season.addEventListener('change',filter);imageFilter.addEventListener('change',filter);vehicleFilter.onchange=modeFilter.onchange=filter;document.getElementById('map-clear').addEventListener('click',()=>{q.value=t.value=season.value=imageFilter.value=vehicleFilter.value=modeFilter.value='';filter()});for(const b of document.querySelectorAll('[data-map-example]'))b.onclick=()=>{q.value=b.dataset.mapExample;t.value=season.value=imageFilter.value=vehicleFilter.value=modeFilter.value='';filter();q.focus()};const noteStatus=document.getElementById('map-notes-status');document.getElementById('map-notes-export').onclick=()=>{const data=Object.fromEntries([...notes].filter(([,a])=>a.value).map(([name,a])=>[name,a.value]));const url=URL.createObjectURL(new Blob([JSON.stringify({schemaVersion:1,notes:data},null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='occulta-map-notes.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};document.getElementById('map-notes-import').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>1000000)throw Error();const data=JSON.parse(await f.text());if(data.schemaVersion!==1||!data.notes||typeof data.notes!=='object'||Array.isArray(data.notes))throw Error();const entries=Object.entries(data.notes);if(entries.some(([name,value])=>!notes.has(name)||typeof value!=='string'||value.length>10000))throw Error();for(const [name,value] of entries){localStorage.setItem('occulta-map-note:'+name,value);const field=notes.get(name);field.value=value;field.nextElementSibling.textContent='Saved locally.'}noteStatus.textContent=entries.length+' map notes imported.'}catch{noteStatus.textContent='Invalid backup or storage unavailable; check your notes before retrying.'}finally{e.target.value=''}};filter()}catch{status.textContent='Map catalog unavailable. Please retry online.'}

// Screenshot viewer: images are not overhead maps.
const dialog=document.createElement('dialog');dialog.style.cssText='width:min(96vw,1100px);max-height:94vh;background:var(--panel);color:inherit;border:1px solid var(--line);padding:12px';dialog.innerHTML='<h3 id="map-view-title">Map screenshot</h3><p>Official screenshot, not a navigational layout. Scroll to pan when zoomed, or tab to the image and use the arrow keys.</p><button type="button" data-close>Close</button> <button type="button" data-minus aria-label="Zoom out">−</button> <button type="button" data-plus aria-label="Zoom in">+</button> <button type="button" data-reset>Reset zoom</button> <output aria-live="polite" aria-atomic="true">Zoom 100%</output><div tabindex="0" role="region" aria-label="Pan map screenshot" style="outline-offset:2px;overflow:auto;max-height:65vh;margin-top:12px"><img alt="" style="display:block;width:100%;max-width:none"></div>';dialog.setAttribute('aria-labelledby','map-view-title');document.body.append(dialog);let zoom=1;const image=dialog.querySelector('img');const pan=image.parentElement
const zoomStatus=dialog.querySelector('output')
function resize(){
  image.style.width=(zoom*100)+'%'
  zoomStatus.textContent='Zoom '+image.style.width
  if(zoom===1)pan.scrollTo(0,0)
}
dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.querySelector('[data-minus]').onclick=()=>{zoom=Math.max(1,zoom-.25);resize()};dialog.querySelector('[data-plus]').onclick=()=>{zoom=Math.min(4,zoom+.25);resize()};dialog.querySelector('[data-reset]').onclick=()=>{zoom=1;resize()};grid.addEventListener('click',e=>{const a=e.target.closest('a');const img=a?.querySelector('img');if(!img||img.hidden||!img.naturalWidth)return;e.preventDefault();zoom=1;resize();image.src=img.src;image.alt=img.alt;dialog.querySelector('h3').textContent=img.alt;dialog.showModal();pan.scrollTo(0,0)});

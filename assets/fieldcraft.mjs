import {tips,guides} from './fieldcraft-data.mjs'

const el = id => document.getElementById('fc-' + id)
const key = 'occulta-fieldcraft-v1'
const filters = ['role','topic','level']
const cards = new Map()
let favorites = new Set()
let readable = true
let visible = []
const message = text => { el('message').textContent = text }
function parse(text) {
  const ids = JSON.parse(text)
  if (!Array.isArray(ids) || !ids.every(id=>tips.some(t=>t.id===id))) throw Error()
  return ids
}
try {
  favorites = new Set(parse(localStorage.getItem(key) ?? '[]'))
} catch {
  readable = false
  message('Saved favorites unavailable. Changes will stay in this tab.')
}
function save() {
  try {
    if (!readable) throw Error()
    localStorage.setItem(key,JSON.stringify([...favorites]))
    message('Saved ' + favorites.size + ' favorites locally.')
  } catch { message('Session only. Export favorites before leaving.') }
  filter()
}
function node(tag,text) {
  const item = document.createElement(tag)
  item.textContent = text
  return item
}
function link(text,href) {
  const a = node('a',text)
  a.href = href
  return a
}
for (const name of filters) {
  for (const value of new Set(tips.map(t=>t[name]))) {
    if (value !== 'All') el(name).add(new Option(value))
  }
  el(name).onchange = filter
}
for (const t of tips) {
  const card = document.createElement('details')
  card.id = 'tip-' + t.id
  const summary = node('summary',t.title)
  summary.append(node('small',[t.role==='All'?'All classes':t.role,t.topic,t.level].join(' / ')))
  const star = node('button','☆ Favorite')
  star.onclick = () => {
    if (favorites.has(t.id)) favorites.delete(t.id)
    else favorites.add(t.id)
    save()
    if (card.hidden) el('saved').focus()
  }
  const related = tips.find(x=>x.id===t.related)
  const actions = node('div','')
  actions.className = 'hq-controls'
  actions.append(star,link('Practice this decision','#practice-'+t.id),
    link('Related • '+related.title,'#tip-'+related.id),link('Review in journal','#journal'))
  card.append(summary,node('p',t.mechanic),
    link(t.status+' ↗ • '+t.game+' • Reviewed '+t.reviewed+' • Patch unspecified',guides[t.source]),
    node('h4','Practice suggestion'),node('p',t.advice),node('p','Example — '+t.example),
    node('p','Common mistake — '+t.mistake),actions)
  cards.set(t.id,{card,star,summary})
  el('list').append(card)
}
function filter() {
  const terms = el('search').value.toLowerCase().trim().split(/\s+/)
  const saved = el('saved').getAttribute('aria-pressed')==='true'
  visible = tips.filter(t=>{
    const {card,star} = cards.get(t.id)
    const selected = favorites.has(t.id)
    star.setAttribute('aria-pressed',String(selected))
    star.textContent = selected ? '★ Favorited' : '☆ Favorite'
    const content = [t.title,t.role,t.level,t.topic,t.mechanic,t.advice,t.example,t.mistake].join(' ').toLowerCase()
    card.hidden = (saved && !selected) || filters.some(k=>el(k).value && t[k]!=='All' && t[k]!==el(k).value) ||
      terms.some(term=>!content.includes(term))
    return !card.hidden
  })
  el('random').disabled = visible.length===0
  el('count').textContent = visible.length ? visible.length+' of '+tips.length+' tips • '+favorites.size+' favorites' : 'No matches. Clear filters to see all tips.'
}
function clear() {
  for (const k of [...filters,'search']) el(k).value = ''
  el('saved').setAttribute('aria-pressed','false')
  filter()
}
function show(t) {
  const {card,summary} = cards.get(t.id)
  if (card.hidden) clear()
  card.open = true
  summary.focus()
  card.scrollIntoView({block:'center'})
}
function route() {
  const t = tips.find(x=>location.hash==='#tip-'+x.id)
  if (t) show(t)
}
window.addEventListener('hashchange',route)
document.addEventListener('click',event=>{
  const a = event.target.closest('a')
  if (a && a.hash===location.hash && a.hash.startsWith('#tip-')) route()
})
el('saved').onclick = () => {
  el('saved').setAttribute('aria-pressed',String(el('saved').getAttribute('aria-pressed')!=='true'))
  filter()
}
el('search').oninput = filter
el('clear').onclick = clear
el('random').onclick = () => show(visible[Math.floor(Math.random()*visible.length)])
const daily = tips[Math.floor(Date.now()/86400000)%tips.length]
el('day').onclick = () => show(daily)
el('home').replaceChildren(link('Fieldcraft today • '+daily.title,'?view=strategies#tip-'+daily.id))
el('import').onchange = async event => {
  const [file] = event.target.files
  event.target.value = ''
  if (!file) return
  if (file.size>16384) return message('Choose a file up to 16 KiB.')
  try {
    const ids = parse(await file.text())
    favorites = new Set([...favorites,...ids])
    save()
  } catch { message('Invalid favorites file. No changes made.') }
}
el('export').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify([...favorites])],{type:'application/json'}))
  const a = link('Export',url)
  a.download = 'occulta-fieldcraft.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
}
filter()
route()

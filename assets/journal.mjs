import { examples, limit, matches, parseJournal, report } from './journal-data.mjs'

const $ = id => document.getElementById('journal-' + id)
const key = 'occulta-journal'
const status = message => { $('status').textContent = message }
let rows = [], snapshot, visible = []
try {
  snapshot = localStorage.getItem(key)
  rows = parseJournal(snapshot ?? '[]')
} catch {
  status('Cannot read local history. Saving is disabled to protect existing data.')
  $('save').disabled = $('import').disabled = $('export').disabled = true
}

for (const [style] of examples) $('template').add(new Option(style))
document.getElementById('load-example').onclick = () => {
  const [style,goal,review,next] = examples[$('template').selectedIndex]
  document.getElementById('sample').textContent =
    'EXAMPLE ONLY • ' + style + '\nGoal — ' + goal + '\nReview — ' + review + '\nNext — ' + next
}
document.getElementById('clear-example').onclick = () => {
  document.getElementById('sample').textContent = ''
}
fetch('./data/map-catalog.json').then(r=>r.json()).then(({maps})=>{
  for (const {name} of maps) $('maps').append(new Option(name, name))
}).catch(()=>{ $('map').placeholder = 'Enter a map name' })

function render() {
  visible = matches(rows, $('search').value, $('filter').value)
  const goals = visible.filter(row => row.next?.trim())
  const reviewed = visible.filter(row => row.progress)
  const met = reviewed.filter(row => row.progress === 'Met').length
  $('count').textContent = visible.length + ' of ' + rows.length + ' matches' +
    (reviewed.length ? ' • Goals met ' + met + '/' + reviewed.length : '') +
    (goals.length ? ' • Last added goal — ' + goals[0].next : '')
  $('list').replaceChildren()
  for (const row of visible) {
    const item = document.createElement('details')
    const heading = document.createElement('summary')
    heading.textContent = [row.date.slice(0,10), row.map, row.result].filter(Boolean).join(' • ')
    const body = document.createElement('p')
    body.textContent = report(row)
    item.append(heading,body)
    $('list').append(item)
  }
}
$('search').oninput = $('filter').onchange = render
render()

function append(batch) {
  const updated = rows.concat(batch)
  const text = JSON.stringify(updated)
  if (new Blob([text]).size > limit) {
    status('History would exceed 2 MiB. No entries added. Export your existing history.')
    return false
  }
  try {
    if (localStorage.getItem(key) !== snapshot) {
      status('History changed in another tab. Copy your draft and reload before saving.')
      return false
    }
    localStorage.setItem(key,text)
  } catch {
    status('Storage unavailable. No entries added. Copy your draft before leaving.')
    return false
  }
  snapshot = text
  rows = updated
  $('search').value = $('filter').value = ''
  render()
  status('Saved locally. Added ' + batch.length + '.')
  return true
}
$('form').onsubmit = event => {
  event.preventDefault()
  const row = Object.fromEntries(new FormData($('form')))
  if (!row.map.trim() && !row.note.trim()) return status('Enter a map or observations.')
  row.date = new Date().toISOString()
  if (append([row])) $('form').reset()
}
$('import').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  if (file.size > limit) return status('File too large. Choose a JSON backup up to 2 MiB.')
  try {
    const batch = parseJournal(await file.text())
    if (batch.length) append(batch)
    else status('Backup contains no matches.')
  } catch {
    status('Invalid journal file. No entries imported.')
  }
}
function download(text, type, extension) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text],{type}))
  link.download = 'occulta-match-journal.' + extension
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href), 10000)
}
$('export').onclick = () => download(JSON.stringify(rows),'application/json','json')
const summary = () => 'Battlefield match journal\n\n' + visible.map(report).join('\n\n')
$('report').onclick = () => download(summary(),'text/plain','txt')
$('print').onclick = () => {
  const tab = window.open('','_blank')
  if (!tab) return status('Allow pop-ups to print the report.')
  tab.document.title = 'Match journal'
  tab.document.body.style.whiteSpace = 'pre-wrap'
  tab.document.body.style.overflowWrap = 'anywhere'
  tab.document.body.textContent = summary()
  tab.print()
}

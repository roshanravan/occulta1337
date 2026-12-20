import {tips} from './fieldcraft-data.mjs'
// Clockwise positions on an illustrative, north-up minimap.
const drills = [
  {
    level:'Beginner', name:'Capture • Siege of Cairo • Assault', positions:[2,3,0],
    read:'Your squad has entered the flag circle from the west. The northern vehicle alert is moving away. You have a short route into the circle.',
    squad:'Call “Joining flag from south” and confirm the squad is staying.',
    solo:'Check that friendly icons remain in the circle before joining them.',
    pick:'Push', why:'Move your avatar into the capture area while the squad is present. Waiting outside for another elimination gives up the chance to help capture.',
    check:'If the vehicle marker returns, break off and check whether the squad still has a spawn.'
  },
  {
    level:'Beginner', name:'Flag defense • Empire State • Support', positions:[3,2,1],
    read:'Your team owns the flag. A teammate is down beside a Brooklyn street, and a rooftop alert appears east. Another player is chasing a retreating opponent.',
    squad:'Call “Holding flag, checking revive” so someone stays on the objective.',
    solo:'Check the revive icon and the flag indicator before leaving cover.',
    pick:'Hold', why:'Keep the flag in view. Reassess before reviving. A standard drag can move a teammate behind cover but takes longer. Use a quick defibrillator revive if the spot is safe in game.',
    check:'Look for a second capture warning before following the chase.'
  },
  {
    level:'Advanced', name:'Crossfire and concealment • Engineer', positions:[0,2,1,3],
    read:'Your vehicle teammate needs repairs. Two damage indicators appear from opposite sides. Smoke hides the street, but the wall beside your avatar has collapsed.',
    squad:'Ask the driver to regroup near the southern block before repairing.',
    solo:'Use the vehicle icon to check whether the driver is still waiting.',
    pick:'Reset', why:'Disengage from the crossfire. Visual concealment alone does not tell you whether a game object stops damage. Find intact hard cover and check for destruction before selecting the repair tool.',
    check:'Return only after the two indicators clear and the vehicle is reachable.'
  },
  {
    level:'Intermediate', name:'Counter-flank • Empire State • Recon', positions:[1,0,2],
    read:'Your squad faces north. A new minimap contact appears south while the flag is still friendly. You can check the alley without leaving the capture area.',
    squad:'Call “South alley, possible flank.” Let the squad decide who turns.',
    solo:'Use a ping and watch for a teammate already responding.',
    pick:'Hold', why:'Turn the camera south and check the alert. Recon spotting can share a visible opponent with teammates. Avoid chasing a stale marker away from the flag.',
    check:'Face east again. Which screen edge now points south? Right.'
  },
  {
    level:'Intermediate', name:'Flanking • Siege of Cairo • Squad movement', positions:[3,1,0],
    read:'Your team needs the opposing flag. Friendly icons have reached its east edge. The northern street has a tank alert and the west approach is open in this scenario.',
    squad:'Confirm “West entry now” with the teammates at the east edge.',
    solo:'Use visible teammates moving into the circle as your timing cue.',
    pick:'Push', why:'Take the short alternate in-game route into the circle. A long flank for a better score could leave your squad alone during capture.',
    check:'Check flag progress from inside the zone. If the squad has respawned elsewhere, choose again.'
  },
  {
    level:'Advanced', name:'Mobile Overwatch • ELR-40 and M277 carbine', positions:[2,0,3],
    read:'Your old sightline no longer covers the active objective. Your squad has moved north and a west alert interrupts the route. A distant opponent is still visible.',
    squad:'Call “Moving to the next flag” and ask which spawn is useful.',
    solo:'Choose a friendly spawn near the new objective on your next deployment.',
    pick:'Reset', why:'Skip the distant engagement. Move to a position that helps the new flag. In the historical Assault setup, practice switching from the single-shot ELR-40 to the M277 before a close objective interaction.',
    check:'Can you see the squad and flag again? Check current loadout availability before trying the switch.'
  }
]

const el = id => document.getElementById('drill-' + id)
const progressKey = 'occulta-strategy-reviewed-v1'
const reviewed = new Set()
let persistent = true
try {
  const stored = JSON.parse(localStorage.getItem(progressKey) || '[]')
  if (!Array.isArray(stored)) throw Error()
  for (const name of stored) if (drills.some(d => d.name === name)) reviewed.add(name)
} catch { persistent = false }
function progress() {
  el('progress').textContent = reviewed.size + ' of ' + drills.length + ' situations reviewed' +
    (persistent ? ' on this device' : ' • session only')
}
progress()
const choice = el('choice')
const buttons = [...el('actions').children]
const directions = ['North','East','South','West']
const markers = ['▲ You','+ Squad','! Alert','! Alert']
const points = [[160,60],[255,148],[160,239],[65,148]]
const current = () => drills[Number(choice.value)]

function display() {
  const d = current()
  const tip = tips.find(t=>t.drill===Number(choice.value))
  el('guide').href = '#tip-' + tip.id
  el('guide').textContent = 'Fieldcraft • ' + tip.title
  const positions = d.positions.map((dir,i) => directions[dir] + ' ' + markers[i].slice(2))
  el('alt').textContent = 'Flag at center. ' + positions.join('. ') + '. Cover northwest and southeast.'
  el('markers').replaceChildren(...d.positions.map((dir,i) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg','text')
    node.setAttribute('x',points[dir][0])
    node.setAttribute('y',points[dir][1])
    if (i >= 2) node.setAttribute('fill','var(--accent)')
    node.textContent = markers[i]
    return node
  }))
  el('name').textContent = d.level + ' • ' + d.name
  el('read').textContent = d.read
  el('call').textContent = el('team').selectedIndex ? d.solo : d.squad
  el('feedback').replaceChildren()
  buttons.forEach(b => b.setAttribute('aria-pressed','false'))
  el('count').textContent = 'Situation ' + (choice.selectedIndex+1) + ' of ' + choice.length + ' • ' + d.name
  el('next').disabled = choice.length < 2
}
function search() {
  const terms = el('query').value.toLowerCase().trim().split(/\s+/)
  choice.replaceChildren()
  drills.forEach((d,i) => {
    if (el('level').value && el('level').value !== d.level) return
    const content = Object.values(d).join(' ').toLowerCase()
    if (terms.every(term => content.includes(term))) choice.add(new Option(d.name,String(i)))
  })
  choice.disabled = el('stage').hidden = !choice.length
  if (choice.length) display()
  else el('count').textContent = 'No matching situations. Try a class or clear the search.'
}
buttons.forEach(button => button.onclick = () => {
  const d = current()
  reviewed.add(d.name)
  if (persistent) {
    try { localStorage.setItem(progressKey,JSON.stringify([...reviewed])) }
    catch { persistent = false }
  }
  progress()
  buttons.forEach(b => b.setAttribute('aria-pressed',String(button === b)))
  el('feedback').textContent = (button.textContent === d.pick ? 'Same choice. ' : 'Another option — ') +
    d.pick + '. ' + d.why + ' ' + d.check
})
el('next').onclick = () => {
  choice.selectedIndex = (choice.selectedIndex + 1) % choice.length
  display()
  choice.focus()
}
el('level').onchange = search
choice.onchange = el('team').onchange = display
el('query').oninput = search
search()

function selectDrill() {
  const tip = tips.find(t => '#practice-' + t.id === location.hash)
  if (!tip) return
  el('level').value = el('query').value = ''
  search()
  choice.value = String(tip.drill)
  display()
  choice.focus()
  document.getElementById('strategy-board').scrollIntoView()
}
window.addEventListener('hashchange',selectDrill)
selectDrill()

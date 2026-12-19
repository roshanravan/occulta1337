const questions = [
  {"topic": "Game modes", "name": "Conquest", "prompt": "Which metric directly reflects Conquest objective ownership?", "options": ["Flags controlled", "Mouse DPI", "Weapon mastery level"], "correct": 0, "reason": "A team can lead in eliminations while losing flags. Check ownership before choosing your next spawn."},
  {"topic": "Game modes", "name": "Rush", "prompt": "What is the central objective interaction in Rush?", "options": ["Changing graphics settings", "Arming or disarming M-COMs", "Collecting weapon skins"], "correct": 1, "reason": "Check the M-COM status. If it is armed, defenders need a defuse and attackers need to protect the interaction."},
  {"topic": "Game modes", "name": "Breakthrough", "prompt": "Which change signals a new phase in Breakthrough?", "options": ["A personal best", "A new sector becomes active", "A teammate changes class"], "correct": 1, "reason": "The playable objective moves with sector progress. Check the active sector again before deploying."},
  {"topic": "Squad play", "name": "Support", "prompt": "Which statistic reflects Support contribution beyond eliminations?", "options": ["Monitor refresh rate", "Account age", "Revives"], "correct": 2, "reason": "A revive can keep the squad together. Check the downed player’s surroundings before committing."},
  {"topic": "Review", "name": "Benchmark", "prompt": "What should a frame-time benchmark compare?", "options": ["Comparable measured runs", "Different games with unrelated settings", "Player rank"], "correct": 0, "reason": "Keep settings and the test scene consistent. Change one setting at a time to isolate its effect."},
  {"topic": "Squad play", "name": "Concealment", "prompt": "What does visual concealment guarantee in Battlefield?", "options": ["Immunity to damage", "Reduced visibility, not guaranteed damage protection", "Unlimited health"], "correct": 1, "reason": "Smoke can hide an avatar while damage still gets through. Check whether nearby cover is intact."},
  {"topic": "Review", "name": "Reflection", "prompt": "What is useful in a post-match review?", "options": ["Only K/D", "Only weapon unlocks", "Objective contribution and team support"], "correct": 2, "reason": "Compare the goal you chose with one observable result. Choose one change to try next round."}
]
const el = id => document.getElementById('academy-' + id)
let set, index, missed

function render() {
  const q = set[index]
  el('step').textContent = q.topic + ' • Question ' + (index + 1) + ' of ' + set.length
  el('question').textContent = q.prompt
  el('feedback').textContent = ''
  el('next').disabled = true
  el('next').textContent = index + 1 === set.length ? 'Repeat set' : 'Next question'
  el('answers').replaceChildren()
  q.options.forEach((label,n) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = label
    button.onclick = () => {
      const correct = n === q.correct
      if (!correct) missed.push(q.name)
      el('feedback').textContent = (correct ? 'Correct. ' : 'Answer — ' + q.options[q.correct] + '. ') + q.reason
      for (const option of el('answers').children) option.disabled = true
      el('score').textContent = (index + 1 - missed.length) + ' / ' + (index + 1) + ' correct'
      if (index + 1 === set.length) {
        el('score').textContent += missed.length ? ' • Review ' + missed.join(', ') : ' • Set complete'
      }
      el('next').disabled = false
    }
    el('answers').append(button)
  })
}
function start() {
  const topic = el('topic')
  set = questions.filter(q => !topic.selectedIndex || q.topic === topic.value)
  index = 0
  missed = []
  el('score').textContent = ''
  render()
}
el('topic').onchange = start
el('next').onclick = () => {
  if (++index === set.length) start()
  else render()
  el('question').focus()
}
start()

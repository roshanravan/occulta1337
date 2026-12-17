export const examples = [
  ['Mobile Overwatch', 'Check the squad marker after every respawn.', 'I followed the first rotation but missed the second while reading the scoreboard.', 'Close the scoreboard before choosing a spawn.'],
  ['Aggressive Assault', 'Stay with the squad during captures.', 'I earned capture points early but arrived alone at the next flag.', 'Check squad readiness before switching objectives.'],
  ['Defensive Anchor', 'Help retain a contested flag.', 'Our squad returned together once but split up after the alert repeated.', 'Call the flag letter when the icon changes.'],
  ['Engineer and Vehicle Support', 'Coordinate repairs with a driver.', 'A request ping worked better than an unannounced repair attempt.', 'Acknowledge the driver’s ping first.'],
  ['Support and Squad Sustainment', 'Respond to supply requests.', 'I helped nearby teammates but missed requests behind the chat overlay.', 'Check request icons after each capture.'],
  ['Recon and Information Support', 'Share useful map updates.', 'One clear ping helped the squad. Repeated pings cluttered the map.', 'Update the ping only when the situation changes.'],
  ['Squad Leader', 'Keep a shared objective active.', 'The first order drew everyone together. I forgot to replace it after capture.', 'Review orders after each flag change.'],
  ['Learning from Defeat', 'Understand a lost round.', 'We won several captures but gave up flags while chasing personal score.', 'Compare held flags at the start and midpoint of the next round.']
]

export const fields = {
  date:'Date', map:'Map', result:'Result', mode:'Mode', role:'Class', loadout:'Loadout',
  style:'Play style', progress:'Previous goal', goal:'Goal', worked:'Worked', failed:'Failed', lesson:'Lesson',
  next:'Next goal', note:'Observations', kd:'K/D', score:'Score', points:'Objective points'
}
export const limit = 2 * 1024 * 1024

export function parseJournal(text) {
  const rows = JSON.parse(text)
  if (!Array.isArray(rows) || rows.some(row =>
    !row || ['date','map','result','note'].some(k => typeof row[k] !== 'string') ||
    Object.entries(row).some(([k,v]) =>
      !Object.hasOwn(fields,k) || typeof v !== 'string' ||
      (['score','points','kd'].includes(k) && v !== '' &&
        (!v.trim() || !(Number(v)>=0 && Number(v)<=99999999) || (k !== 'kd' && !Number.isInteger(Number(v)))))
    )
  )) throw Error('Invalid journal')
  return rows
}

export function matches(rows, query, result) {
  const term = query.trim().toLowerCase()
  return rows.filter(row => (!result || row.result === result) &&
    Object.values(row).some(value => value.toLowerCase().includes(term))).reverse()
}

export function report(row) {
  return Object.entries(fields).filter(([key]) => row[key])
    .map(([key,label]) => label + ' — ' + row[key]).join('\n')
}

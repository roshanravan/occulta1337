/**
 * CP11 — Provider-agnostic Battlefield 6 Player Statistics & Live Season Status engine.
 *
 * Verified findings (2026-12-27):
 * - GameTools (https://api.gametools.network) supports CORS from https://roshanravan.omg.lol.
 * - /bf6/gameevents/ returns HTTP 200 with active Battlefield 6 Season & Battle Pass windows (zero auth).
 * - /bf6/stats/?name=occulta1337&platform=ea returns HTTP 404 ("Player not found") unless public stat
 *   sharing is enabled/indexed; never fabricate player statistics.
 *
 * Features: explicit state machine (idle | loading | ready | stale | unavailable | offline),
 * localStorage TTL cache, client rate-limit cooldown, and offline manual EA season snapshot tracker.
 */

export const PLAYER_CACHE_KEY = 'occulta-player-stats-cache-v1'
export const PLAYER_SNAPSHOTS_KEY = 'occulta-player-snapshots-v1'
export const SNAPSHOT_SCHEMA = 'occulta.player-snapshots.v1'
export const GAMETOOLS_BASE = 'https://api.gametools.network'
export const ALLOWED_PLATFORMS = Object.freeze(['ea', 'pc', 'steam', 'epic', 'xbox', 'psn', 'xboxseries', 'ps5'])
export const CACHE_TTL_MS = 30 * 60 * 1000
export const COOLDOWN_MS = 15 * 1000

export function normalizeSeasonEvents(payload) {
  if (!payload || !Array.isArray(payload.events)) return []
  return payload.events
    .filter(ev => ev && typeof ev.name === 'string')
    .map(ev => ({
      name: ev.name.slice(0, 60),
      active: Boolean(ev.active),
      startUnix: Number(ev.validUntil?.start?.value) || null,
      endUnix: Number(ev.validUntil?.end?.value) || null
    }))
}

export function normalizePlayerStats(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload.errors)) return null
  const num = v => (Number.isFinite(Number(v)) ? Number(v) : null)
  const name = String(payload.userName || payload.name || '').trim()
  if (!name) return null
  return {
    provider: 'gametools',
    userName: name.slice(0, 60),
    kills: num(payload.kills),
    deaths: num(payload.deaths),
    killDeath: num(payload.killDeath),
    killsPerMinute: num(payload.killsPerMinute),
    winPercent: payload.winPercent != null ? String(payload.winPercent).slice(0, 20) : null,
    secondsPlayed: num(payload.secondsPlayed),
    fetchedAt: new Date().toISOString()
  }
}

export function validateManualSnapshots(raw) {
  if (!raw || typeof raw !== 'object' || raw.schemaVersion !== SNAPSHOT_SCHEMA) return null
  if (!Array.isArray(raw.snapshots) || raw.snapshots.length > 200) return null
  const out = []
  for (const s of raw.snapshots) {
    if (!s || typeof s !== 'object') return null
    const label = String(s.label || '').trim().slice(0, 80)
    const date = String(s.date || '').trim()
    if (!label || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
    const nonNeg = v => (v === null || v === '' || v === undefined ? null : (Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : NaN))
    const kills = nonNeg(s.kills)
    const deaths = nonNeg(s.deaths)
    const assists = nonNeg(s.assists)
    const objectives = nonNeg(s.objectives)
    if ([kills, deaths, assists, objectives].some(Number.isNaN)) return null
    out.push({
      label,
      date,
      kills,
      deaths,
      assists,
      objectives,
      sourceNote: String(s.sourceNote || 'Manual EA profile entry').trim().slice(0, 120)
    })
  }
  return out
}

export async function fetchGameToolsSeasonStatus({
  fetchImpl = globalThis.fetch,
  isOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false),
  nowMs = () => Date.now(),
  cache = null
} = {}) {
  const now = nowMs()
  if (cache?.season && Number.isFinite(cache.season.fetchedAtMs)) {
    const age = now - cache.season.fetchedAtMs
    if (!isOnline()) {
      return { state: 'stale', events: cache.season.events, message: 'Offline — showing cached Battlefield 6 season status.', fetchedAtMs: cache.season.fetchedAtMs }
    }
    if (age < CACHE_TTL_MS && cache.season.events?.length) {
      return { state: 'ready', events: cache.season.events, message: 'Showing cached GameTools BF6 season status (TTL 30m).', fetchedAtMs: cache.season.fetchedAtMs, fromCache: true }
    }
  }
  if (!isOnline()) {
    return { state: 'offline', events: [], message: 'Device is offline and no cached BF6 season status is stored yet.' }
  }
  try {
    const res = await fetchImpl(`${GAMETOOLS_BASE}/bf6/gameevents/`, { headers: { Accept: 'application/json' } })
    if (!res.ok) {
      return { state: 'unavailable', events: cache?.season?.events || [], message: `GameTools season endpoint returned HTTP ${res.status}.` }
    }
    const events = normalizeSeasonEvents(await res.json())
    return { state: 'ready', events, message: `Loaded ${events.length} active/documented BF6 event record(s) from GameTools.`, fetchedAtMs: now }
  } catch {
    return {
      state: cache?.season?.events?.length ? 'stale' : 'unavailable',
      events: cache?.season?.events || [],
      message: 'Could not reach GameTools API (network or CORS restriction).'
    }
  }
}

export async function fetchGameToolsPlayer({
  name,
  platform = 'ea',
  fetchImpl = globalThis.fetch,
  isOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false)
} = {}) {
  const cleanName = String(name || '').trim().slice(0, 60)
  const cleanPlatform = ALLOWED_PLATFORMS.includes(platform) ? platform : 'ea'
  if (!cleanName) return { state: 'idle', stats: null, message: 'Enter an EA / Battlefield 6 handle to check.' }
  if (!isOnline()) return { state: 'offline', stats: null, message: 'Offline — live lookup paused. Use manual snapshots or cached records.' }
  try {
    const url = `${GAMETOOLS_BASE}/bf6/stats/?name=${encodeURIComponent(cleanName)}&platform=${encodeURIComponent(cleanPlatform)}`
    const res = await fetchImpl(url, { headers: { Accept: 'application/json' } })
    if (res.status === 404) {
      return {
        state: 'unavailable',
        stats: null,
        httpStatus: 404,
        message: `GameTools returned HTTP 404 ("Player not found") for "${cleanName}" (${cleanPlatform}). Public EA stat-sharing may be disabled or not indexed by GameTools. Use the official EA Player Profile or Tracker.gg links, or log a manual snapshot below.`
      }
    }
    if (res.status === 429) {
      return { state: 'unavailable', stats: null, httpStatus: 429, message: 'GameTools rate limit reached (HTTP 429). Wait before retrying.' }
    }
    if (!res.ok) {
      return { state: 'unavailable', stats: null, httpStatus: res.status, message: `GameTools player endpoint returned HTTP ${res.status}.` }
    }
    const stats = normalizePlayerStats(await res.json())
    if (!stats) {
      return { state: 'unavailable', stats: null, message: 'GameTools returned no readable player statistics.' }
    }
    return { state: 'ready', stats, httpStatus: 200, message: `Loaded live GameTools stats for ${stats.userName}.` }
  } catch {
    return { state: 'unavailable', stats: null, message: 'Live lookup failed (network or provider outage). No figures were fabricated.' }
  }
}

function mountPlayerStats() {
  const section = document.getElementById('battlefield')
  if (!section || document.getElementById('player-stats-workbench')) return

  const card = document.createElement('article')
  card.className = 'card'
  card.id = 'player-stats-workbench'
  card.style.marginTop = '16px'

  const h3 = document.createElement('h3')
  h3.textContent = 'CP11 Player Statistics & Live Season Status'
  const intro = document.createElement('p')
  intro.textContent = 'Opt-in public GameTools BF6 checks (zero credentials, never auto-fetched on load) plus offline manual EA season snapshot logging. Missing or 404 API data is never fabricated.'

  const controls = document.createElement('div')
  controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin:10px 0'

  const seasonBtn = document.createElement('button')
  seasonBtn.id = 'ps-check-season'
  seasonBtn.type = 'button'
  seasonBtn.textContent = 'Check live BF6 Season status'

  const handleLabel = document.createElement('label')
  handleLabel.textContent = 'Handle '
  const handleInput = document.createElement('input')
  handleInput.id = 'ps-handle'
  handleInput.type = 'text'
  handleInput.value = 'occulta1337'
  handleInput.maxLength = 60
  handleLabel.append(handleInput)

  const platLabel = document.createElement('label')
  platLabel.textContent = 'Platform '
  const platSelect = document.createElement('select')
  platSelect.id = 'ps-platform'
  for (const p of ALLOWED_PLATFORMS) platSelect.add(new Option(p.toUpperCase(), p))
  platLabel.append(platSelect)

  const lookupBtn = document.createElement('button')
  lookupBtn.id = 'ps-lookup-player'
  lookupBtn.type = 'button'
  lookupBtn.textContent = 'Check GameTools stats'

  controls.append(seasonBtn, handleLabel, platLabel, lookupBtn)

  const stateOut = document.createElement('p')
  stateOut.id = 'ps-status'
  stateOut.setAttribute('role', 'status')
  stateOut.className = 'small'
  stateOut.textContent = 'State: idle — click a check button to query GameTools online, or log an official EA snapshot offline below.'

  const liveResult = document.createElement('div')
  liveResult.id = 'ps-live-result'

  // Manual snapshot offline fallback
  const snapDetails = document.createElement('details')
  snapDetails.id = 'ps-manual-snapshots'
  snapDetails.style.marginTop = '12px'
  const snapSum = document.createElement('summary')
  snapSum.textContent = 'Offline manual EA season & match snapshots'

  const snapForm = document.createElement('form')
  snapForm.id = 'ps-snap-form'
  snapForm.className = 'grid'
  const mk = (lbl, name, type, attrs = {}) => {
    const l = document.createElement('label')
    l.textContent = lbl + ' '
    const i = document.createElement('input')
    i.name = name
    i.type = type
    for (const [k, v] of Object.entries(attrs)) i.setAttribute(k, String(v))
    l.append(i)
    return l
  }
  snapForm.append(
    mk('Season / snapshot label', 'label', 'text', { maxlength: 80, required: '', placeholder: 'e.g. Season 5 — Siege of Las Vegas' }),
    mk('Date', 'date', 'date', { required: '', value: new Date().toISOString().slice(0, 10) }),
    mk('Kills', 'kills', 'number', { min: 0, step: 1 }),
    mk('Deaths', 'deaths', 'number', { min: 0, step: 1 }),
    mk('Assists', 'assists', 'number', { min: 0, step: 1 }),
    mk('Objectives', 'objectives', 'number', { min: 0, step: 1 }),
    mk('Source note', 'sourceNote', 'text', { maxlength: 120, placeholder: 'Official EA stats page' })
  )
  const snapSaveBtn = document.createElement('button')
  snapSaveBtn.type = 'submit'
  snapSaveBtn.textContent = 'Save manual snapshot'
  snapForm.append(snapSaveBtn)

  const snapList = document.createElement('div')
  snapList.id = 'ps-snap-list'
  snapDetails.append(snapSum, snapForm, snapList)

  card.append(h3, intro, controls, stateOut, liveResult, snapDetails)
  section.append(card)

  let cache = {}
  try { cache = JSON.parse(localStorage.getItem(PLAYER_CACHE_KEY) || '{}') || {} } catch {}
  let snapshots = []
  try {
    const saved = JSON.parse(localStorage.getItem(PLAYER_SNAPSHOTS_KEY) || 'null')
    const valid = validateManualSnapshots(saved)
    if (valid) snapshots = valid
  } catch {}
  let lastFetchAt = 0

  function saveCache() {
    try { localStorage.setItem(PLAYER_CACHE_KEY, JSON.stringify(cache)) } catch {}
  }
  function saveSnapshots() {
    try { localStorage.setItem(PLAYER_SNAPSHOTS_KEY, JSON.stringify({ schemaVersion: SNAPSHOT_SCHEMA, snapshots })); return true } catch { return false }
  }

  function renderSnapshots() {
    snapList.replaceChildren()
    if (!snapshots.length) {
      const p = document.createElement('p')
      p.className = 'small'
      p.textContent = 'No manual snapshots recorded yet.'
      snapList.append(p)
      return
    }
    snapshots.forEach((s, idx) => {
      const row = document.createElement('p')
      row.textContent = `${s.date} · ${s.label} — K/D/A: ${s.kills ?? '—'}/${s.deaths ?? '—'}/${s.assists ?? '—'} · Obj: ${s.objectives ?? '—'} (${s.sourceNote})`
      const rm = document.createElement('button')
      rm.type = 'button'
      rm.textContent = 'Delete'
      rm.setAttribute('aria-label', `Delete snapshot ${s.label}`)
      rm.style.marginLeft = '8px'
      rm.onclick = () => {
        snapshots.splice(idx, 1)
        saveSnapshots()
        renderSnapshots()
      }
      row.append(rm)
      snapList.append(row)
    })
  }

  seasonBtn.onclick = async () => {
    const now = Date.now()
    if (now - lastFetchAt < COOLDOWN_MS && cache.season?.events?.length) {
      stateOut.textContent = 'State: ready (cooldown active — showing cached BF6 season status).'
      return
    }
    lastFetchAt = now
    seasonBtn.disabled = true
    stateOut.textContent = 'State: loading — checking GameTools BF6 season status…'
    try {
      const res = await fetchGameToolsSeasonStatus({ cache })
      stateOut.textContent = `State: ${res.state} — ${res.message}`
      liveResult.replaceChildren()
      if (res.events?.length) {
        if (res.state === 'ready' && !res.fromCache) {
          cache.season = { events: res.events, fetchedAtMs: res.fetchedAtMs }
          saveCache()
        }
        const ul = document.createElement('ul')
        for (const ev of res.events) {
          const li = document.createElement('li')
          const endText = ev.endUnix ? new Date(ev.endUnix * 1000).toISOString().slice(0, 10) : 'n/a'
          li.textContent = `${ev.name} — ${ev.active ? 'Active' : 'Inactive'} (through ${endText})`
          ul.append(li)
        }
        liveResult.append(ul)
      }
    } finally {
      seasonBtn.disabled = false
    }
  }

  lookupBtn.onclick = async () => {
    lookupBtn.disabled = true
    stateOut.textContent = 'State: loading — querying GameTools BF6 stats…'
    try {
      const res = await fetchGameToolsPlayer({ name: handleInput.value, platform: platSelect.value })
      stateOut.textContent = `State: ${res.state} — ${res.message}`
      liveResult.replaceChildren()
      if (res.stats) {
        const p = document.createElement('p')
        p.textContent = `${res.stats.userName} — K/D: ${res.stats.killDeath ?? '—'} · Kills: ${res.stats.kills ?? '—'} · Deaths: ${res.stats.deaths ?? '—'} · KPM: ${res.stats.killsPerMinute ?? '—'} · Win%: ${res.stats.winPercent ?? '—'}`
        liveResult.append(p)
      }
    } finally {
      lookupBtn.disabled = false
    }
  }

  snapForm.addEventListener('submit', e => {
    e.preventDefault()
    const fd = new FormData(snapForm)
    const entry = {
      label: String(fd.get('label') || '').trim(),
      date: String(fd.get('date') || '').trim(),
      kills: fd.get('kills') === '' ? null : Number(fd.get('kills')),
      deaths: fd.get('deaths') === '' ? null : Number(fd.get('deaths')),
      assists: fd.get('assists') === '' ? null : Number(fd.get('assists')),
      objectives: fd.get('objectives') === '' ? null : Number(fd.get('objectives')),
      sourceNote: String(fd.get('sourceNote') || 'Official EA stats page').trim()
    }
    const valid = validateManualSnapshots({ schemaVersion: SNAPSHOT_SCHEMA, snapshots: [entry] })
    if (!valid) {
      stateOut.textContent = 'State: idle — enter a valid snapshot label, date, and non-negative integers.'
      return
    }
    snapshots.unshift(valid[0])
    saveSnapshots()
    stateOut.textContent = `Saved manual snapshot "${entry.label}" locally.`
    snapForm.reset()
    renderSnapshots()
  })

  renderSnapshots()
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountPlayerStats, { once: true })
  } else {
    mountPlayerStats()
  }
}

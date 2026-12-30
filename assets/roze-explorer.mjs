/**
 * Interactive ROZE Data-Optimized Weapon Builds & FTK Explorer (BF6 MP 2.1.3.0).
 * Pure math/filter helpers exported for Node testing; accessible dark tactical-orange UI
 * mounted inside #weapon-intelligence without modifying gated Sym.gg policy notes.
 */

export const ROZE_DATA_URL = './data/roze-builds-2.1.3.0.json'
export const ROZE_SOURCE_DOC_URL = 'https://docs.google.com/document/d/1w4TlREPJtB2onm7HinKaBMspNcmcKlv6XJIHCpoP5Jc/edit'
export const ROZE_CLASSES = Object.freeze(['All', 'ARs', 'Carbines', 'SMGs', 'LMGs', 'DMRs'])
export const ROZE_DISTANCES = Object.freeze(['10', '20', '30', '40', '60', '75'])
export const ROZE_MOVING_DISTANCES = Object.freeze(['20', '30', '40', '60', '75'])

const STYLE_ID = 'roze-explorer-styles'

/**
 * ROZE custom strafe-split weighting methodology:
 * - Kill rates are weighted by attempts: p(w) = (1 - w)*p0 + w*p1
 * - Mean FTK is weighted by successful kills: t(w) = ((1 - w)*p0*t0 + w*p1*t1) / p(w)
 * - Mean ms at 60 Hz = meanFrames * (1000 / 60)
 */
export function computeWeightedFtk(cell, strafePct = 50, tickRateHz = 60) {
  if (!cell || typeof cell !== 'object') return null
  const clamped = Number.isFinite(Number(strafePct)) ? Math.max(0, Math.min(100, Number(strafePct))) : 50
  const w = clamped / 100
  const s = 1 - w
  const p0 = Number(cell.stillKillPct)
  const p1 = Number(cell.strafeKillPct)
  const t0 = Number(cell.stillFrames)
  const t1 = Number(cell.strafeFrames)
  if (![p0, p1, t0, t1].every(Number.isFinite)) return null

  const killPct = s * p0 + w * p1
  const meanFrames = killPct > 0 ? (s * p0 * t0 + w * p1 * t1) / killPct : null
  const meanMs = meanFrames === null ? null : (meanFrames * 1000) / tickRateHz

  return {
    strafePct: clamped,
    killPct,
    meanFrames,
    meanMs,
    stillFrames: t0,
    strafeFrames: t1,
    stillKillDisplay: cell.stillKillDisplay || `${p0}%`,
    strafeKillDisplay: cell.strafeKillDisplay || `${p1}%`
  }
}

export function filterRozeBuilds(builds, { weaponClass = 'All', query = '' } = {}) {
  const list = Array.isArray(builds) ? builds : []
  const q = String(query || '').trim().toLowerCase()
  return list.filter(b => {
    if (weaponClass && weaponClass !== 'All' && b.weaponClass !== weaponClass) return false
    if (!q) return true
    const hay = [
      b.name,
      b.weaponClass,
      ...(b.attachments || []),
      ...(b.altVariants || []).flatMap(v => [v.label, v.note || '', ...(v.attachments || [])]),
      b.notes || ''
    ].join(' ').toLowerCase()
    return q.split(/\s+/).every(tok => hay.includes(tok))
  })
}

export function filterMovingAds(rows, { weaponClass = 'All', query = '' } = {}) {
  const list = Array.isArray(rows) ? rows : []
  const q = String(query || '').trim().toLowerCase()
  return list.filter(r => {
    if (weaponClass && weaponClass !== 'All' && r.weaponClass !== weaponClass) return false
    if (!q) return true
    const hay = `${r.weapon} ${r.weaponClass}`.toLowerCase()
    return q.split(/\s+/).every(tok => hay.includes(tok))
  })
}

export function compareBuilds(buildA, buildB, ftkById, strafePct = 50) {
  if (!buildA || !buildB) return null
  const ftkA = buildA.ftkId ? ftkById.get(buildA.ftkId) : null
  const ftkB = buildB.ftkId ? ftkById.get(buildB.ftkId) : null
  const distances = ROZE_DISTANCES.map(d => {
    const a = ftkA?.distances?.[d] ? computeWeightedFtk(ftkA.distances[d], strafePct) : null
    const b = ftkB?.distances?.[d] ? computeWeightedFtk(ftkB.distances[d], strafePct) : null
    const frameDelta = a?.meanFrames != null && b?.meanFrames != null ? a.meanFrames - b.meanFrames : null
    const msDelta = a?.meanMs != null && b?.meanMs != null ? a.meanMs - b.meanMs : null
    const killDelta = a && b ? a.killPct - b.killPct : null
    return { distance: d, a, b, frameDelta, msDelta, killDelta }
  })
  const setA = new Set(buildA.attachments || [])
  const setB = new Set(buildB.attachments || [])
  return {
    a: buildA,
    b: buildB,
    rpmDelta: buildA.rpm - buildB.rpm,
    adsDelta: buildA.adsMs - buildB.adsMs,
    spreadDelta: Number((buildA.movingSpreadDeg - buildB.movingSpreadDeg).toFixed(2)),
    sharedAttachments: (buildA.attachments || []).filter(x => setB.has(x)),
    onlyA: (buildA.attachments || []).filter(x => !setB.has(x)),
    onlyB: (buildB.attachments || []).filter(x => !setA.has(x)),
    distances
  }
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = `
#roze-explorer{margin:12px 0 20px;border-top:2px solid var(--accent,#ff9140)}
.roze-meta{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}
.roze-pill{display:inline-flex;align-items:center;padding:3px 9px;border-radius:999px;border:1px solid var(--line,#303b43);background:var(--bg,#101417);font:600 .75rem/1.4 ui-monospace,monospace;color:var(--accent,#ff9140)}
a.roze-pill{text-decoration:underline;text-underline-offset:.18em}
a.roze-pill:hover,a.roze-pill:focus-visible{border-color:var(--accent,#ff9140)}
.roze-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;padding:12px;border:1px solid var(--line,#303b43);border-radius:8px;background:var(--bg,#101417);margin:12px 0}
.roze-group{display:flex;flex-wrap:wrap;gap:6px}
.roze-group button{min-height:40px;padding:6px 11px;border-radius:6px;border:1px solid var(--line,#303b43);background:var(--panel,#171e24);color:inherit;font-size:.84rem;cursor:pointer}
.roze-group button[aria-pressed="true"]{border-color:var(--accent,#ff9140);background:var(--accent,#ff9140);color:#101417;font-weight:700}
.roze-slider-wrap{flex:1 1 220px;min-width:0}
.roze-slider-wrap input[type=range]{width:100%;accent-color:var(--accent,#ff9140)}
.roze-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px;margin-top:12px}
.roze-card{background:var(--bg,#101417);border:1px solid var(--line,#303b43);border-top:2px solid var(--accent,#ff9140);border-radius:8px;padding:14px;display:flex;flex-direction:column;gap:8px;min-width:0}
.roze-card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.roze-card-head h4{margin:0;font-size:1.02rem}
.roze-specs{display:flex;flex-wrap:wrap;gap:6px;font:600 .78rem/1.3 ui-monospace,monospace;color:var(--accent,#ff9140)}
.roze-specs span{padding:2px 7px;border:1px solid var(--line,#303b43);border-radius:4px;background:var(--panel,#171e24)}
.roze-atts{display:flex;flex-wrap:wrap;gap:5px}
.roze-atts span{padding:2px 7px;border-radius:4px;background:var(--panel,#171e24);border:1px solid var(--line,#303b43);font-size:.78rem}
.roze-alt{padding:8px;border-left:2px solid var(--accent,#ff9140);background:var(--panel,#171e24);border-radius:4px;font-size:.82rem}
.roze-ftk-mini{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;font:600 .76rem/1.35 ui-monospace,monospace}
.roze-ftk-mini div{padding:6px;border:1px solid var(--line,#303b43);border-radius:5px;background:var(--panel,#171e24);text-align:center}
.roze-gain{display:inline-block;padding:1px 5px;border-radius:4px;background:#1f3b2c;color:#9df2bc;font:700 .74rem/1.3 ui-monospace,monospace;margin-left:4px}
.roze-gain-hi{background:#3d2817;color:#ffb477}
.roze-table-wrap{overflow-x:auto;max-width:100%;margin-top:10px}
.roze-table{width:100%;border-collapse:collapse;font-size:.84rem;display:table}
.roze-table th,.roze-table td{padding:7px 8px;border-bottom:1px solid var(--line,#303b43);text-align:left;vertical-align:top}
.roze-table th{color:var(--accent,#ff9140);font:700 .76rem/1.3 ui-monospace,monospace;white-space:nowrap}
.roze-sub{display:block;font-size:.72rem;color:var(--muted,#aab7bf)}
.roze-compare-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin:10px 0}
.roze-compare-bar label{flex:1 1 200px;min-width:0}
.roze-compare-bar select{display:block;width:100%;min-height:44px;background:var(--bg,#101417);color:inherit;border:1px solid var(--line,#303b43);padding:8px;border-radius:6px}
.roze-presets{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.roze-presets button{min-height:38px;padding:5px 10px;border-radius:999px;border:1px solid var(--line,#303b43);background:var(--bg,#101417);color:inherit;font-size:.8rem;cursor:pointer}
.roze-presets button:hover{border-color:var(--accent,#ff9140)}
.roze-better{color:#8bf0b0;font-weight:700}
.roze-worse{color:#ff9b85}
#roze-explorer [hidden]{display:none!important}
`
  document.head.append(style)
}

function mountRozeExplorer() {
  const section = document.getElementById('weapon-intelligence')
  if (!section) return
  const existing = document.getElementById('roze-explorer')
  if (existing?.dataset.rozeMounted === 'true') return
  injectStyles()

  const root = existing || document.createElement('article')
  root.className = 'card'
  root.id = 'roze-explorer'
  root.dataset.rozeMounted = 'true'
  root.setAttribute('aria-labelledby', 'roze-explorer-heading')
  root.replaceChildren()

  const tag = document.createElement('div')
  tag.className = 'tag'
  tag.textContent = 'BF6 MP 2.1.3.0 / COMMUNITY SIM REFERENCE'

  const h3 = document.createElement('h3')
  h3.id = 'roze-explorer-heading'
  h3.textContent = 'ROZE Data-Optimized Weapon Builds & FTK Explorer'

  const meta = document.createElement('div')
  meta.className = 'roze-meta'
  for (const label of [
    'Source: ROZE (made for Enders)',
    'Patch: BF6 MP 2.1.3.0 (through Dec 8, 2026)',
    'Upstream sim: raymdl/BF6-Weapon-Analyzer'
  ]) {
    const span = document.createElement('span')
    span.className = 'roze-pill'
    span.textContent = label
    meta.append(span)
  }
  const sourceDocLink = document.createElement('a')
  sourceDocLink.className = 'roze-pill'
  sourceDocLink.id = 'roze-source-doc-link'
  sourceDocLink.href = ROZE_SOURCE_DOC_URL
  sourceDocLink.target = '_blank'
  sourceDocLink.rel = 'noopener noreferrer'
  sourceDocLink.textContent = 'Original Doc (ROZE / Made for Enders)'
  meta.append(sourceDocLink)
  const simPill = document.createElement('span')
  simPill.className = 'roze-pill'
  simPill.textContent = '60 Hz · 15 shots/1 mag · 100k still / 100k strafe'
  meta.append(simPill)

  const caveat = document.createElement('p')
  caveat.className = 'small'
  caveat.textContent = 'Third-party community simulation & build reference (raymdl/BF6-Weapon-Analyzer carries no open-source license; Sym.gg redistribution remains gated under Weapon Data Policy). Omissions: tracking, sway, cover, reloads, aim assist, and network delay. Newer patches may differ.'

  const condDetails = document.createElement('details')
  condDetails.id = 'roze-test-conditions'
  const condSum = document.createElement('summary')
  condSum.textContent = 'Simulation methodology & test conditions (kht BFV convention)'
  const condBody = document.createElement('p')
  condBody.className = 'small'
  condBody.textContent = 'Loading methodology…'
  condDetails.append(condSum, condBody)

  // Controls bar
  const bar = document.createElement('div')
  bar.className = 'roze-bar'

  const classGroup = document.createElement('div')
  classGroup.className = 'roze-group'
  classGroup.setAttribute('role', 'group')
  classGroup.setAttribute('aria-label', 'Filter ROZE builds by weapon class')

  const searchLabel = document.createElement('label')
  searchLabel.style.cssText = 'flex:1 1 200px;min-width:0'
  searchLabel.textContent = 'Search builds or attachments '
  const searchInput = document.createElement('input')
  searchInput.id = 'roze-search'
  searchInput.type = 'search'
  searchInput.placeholder = 'e.g. M4A1, Synthetic Tip, Ribbed…'
  searchLabel.append(searchInput)

  const sliderWrap = document.createElement('div')
  sliderWrap.className = 'roze-slider-wrap'
  const sliderLabel = document.createElement('label')
  sliderLabel.setAttribute('for', 'roze-strafe-slider')
  sliderLabel.textContent = 'Strafe engagement split: '
  const sliderOut = document.createElement('output')
  sliderOut.id = 'roze-strafe-value'
  sliderOut.setAttribute('for', 'roze-strafe-slider')
  sliderOut.textContent = '50% strafing / 50% stationary'
  const slider = document.createElement('input')
  slider.id = 'roze-strafe-slider'
  slider.type = 'range'
  slider.min = '0'
  slider.max = '100'
  slider.step = '5'
  slider.value = '50'
  slider.setAttribute('aria-valuetext', '50% strafing / 50% stationary')
  sliderWrap.append(sliderLabel, sliderOut, slider)

  bar.append(classGroup, searchLabel, sliderWrap)

  // View tabs
  const tabBar = document.createElement('div')
  tabBar.className = 'roze-group'
  tabBar.id = 'roze-view-tabs'
  tabBar.setAttribute('role', 'group')
  tabBar.setAttribute('aria-label', 'ROZE Explorer views')

  const status = document.createElement('p')
  status.id = 'roze-status'
  status.className = 'small'
  status.setAttribute('role', 'status')
  status.textContent = 'Loading ROZE 2.1.3.0 dataset…'

  const panelBuilds = document.createElement('div')
  panelBuilds.id = 'roze-panel-builds'
  const panelFtk = document.createElement('div')
  panelFtk.id = 'roze-panel-ftk'
  panelFtk.hidden = true
  const panelMoving = document.createElement('div')
  panelMoving.id = 'roze-panel-moving'
  panelMoving.hidden = true
  const panelCompare = document.createElement('div')
  panelCompare.id = 'roze-panel-compare'
  panelCompare.hidden = true

  root.append(tag, h3, meta, caveat, condDetails, bar, tabBar, status, panelBuilds, panelFtk, panelMoving, panelCompare)

  // Always promote to the very first card/entry inside #weapon-intelligence
  const firstEntry = [...section.children].find(el => el !== root && el.matches('.grid, article.card'))
  if (firstEntry) section.insertBefore(root, firstEntry)
  else if (!root.parentElement) section.append(root)

  const state = {
    data: null,
    ftkById: new Map(),
    weaponClass: 'All',
    query: '',
    strafePct: 50,
    tab: 'builds',
    compareA: 'carbines-m4a1',
    compareB: 'carbines-ak-205'
  }

  const tabs = [
    { id: 'builds', label: 'Build Cards (55)' },
    { id: 'ftk', label: 'FTK Matrix (10–75 m)' },
    { id: 'moving', label: 'Moving ADS (0.32° vs 0.22°)' },
    { id: 'compare', label: 'Side-by-Side Compare' }
  ]

  function renderTabs() {
    tabBar.replaceChildren()
    for (const t of tabs) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.dataset.rozeTab = t.id
      btn.setAttribute('aria-pressed', String(state.tab === t.id))
      btn.textContent = t.label
      btn.onclick = () => {
        state.tab = t.id
        renderTabs()
        syncPanels()
        renderActivePanel()
      }
      tabBar.append(btn)
    }
  }

  function renderClassButtons() {
    classGroup.replaceChildren()
    for (const cls of ROZE_CLASSES) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.dataset.rozeClass = cls
      btn.setAttribute('aria-pressed', String(state.weaponClass === cls))
      btn.textContent = cls
      btn.onclick = () => {
        state.weaponClass = cls
        renderClassButtons()
        renderActivePanel()
      }
      classGroup.append(btn)
    }
  }

  function syncPanels() {
    panelBuilds.hidden = state.tab !== 'builds'
    panelFtk.hidden = state.tab !== 'ftk'
    panelMoving.hidden = state.tab !== 'moving'
    panelCompare.hidden = state.tab !== 'compare'
  }

  function renderBuildsPanel() {
    panelBuilds.replaceChildren()
    const d = state.data
    const filtered = filterRozeBuilds(d.builds, { weaponClass: state.weaponClass, query: state.query })
    status.textContent = `Showing ${filtered.length} of ${d.builds.length} ROZE 2.1.3.0 builds · Split: ${state.strafePct}% strafing / ${100 - state.strafePct}% stationary.`

    if (state.weaponClass !== 'All' && d.classNotes?.[state.weaponClass]) {
      const note = document.createElement('p')
      note.className = 'small'
      note.style.marginTop = '8px'
      note.textContent = `${state.weaponClass}: ${d.classNotes[state.weaponClass]}`
      panelBuilds.append(note)
    }

    if (!filtered.length) {
      const empty = document.createElement('p')
      empty.className = 'small'
      empty.textContent = 'No builds match that filter. Press Escape in search or switch to All classes.'
      panelBuilds.append(empty)
      return
    }

    const grid = document.createElement('div')
    grid.className = 'roze-grid'
    for (const b of filtered) {
      const card = document.createElement('article')
      card.className = 'roze-card'

      const head = document.createElement('div')
      head.className = 'roze-card-head'
      const h4 = document.createElement('h4')
      h4.textContent = b.name
      const clsBadge = document.createElement('span')
      clsBadge.className = 'roze-pill'
      clsBadge.textContent = b.weaponClass
      head.append(h4, clsBadge)

      const specs = document.createElement('div')
      specs.className = 'roze-specs'
      for (const s of [`${b.rpm} RPM`, `${b.adsMs} ms ADS`, `${b.movingSpreadDeg.toFixed(2)}° moving`]) {
        const sp = document.createElement('span')
        sp.textContent = s
        specs.append(sp)
      }

      const atts = document.createElement('div')
      atts.className = 'roze-atts'
      for (const a of b.attachments) {
        const sp = document.createElement('span')
        sp.textContent = a
        atts.append(sp)
      }

      card.append(head, specs, atts)

      const ftkRow = b.ftkId ? state.ftkById.get(b.ftkId) : null
      if (ftkRow) {
        const mini = document.createElement('div')
        mini.className = 'roze-ftk-mini'
        for (const dist of ['20', '40', '60']) {
          const w = computeWeightedFtk(ftkRow.distances[dist], state.strafePct)
          const box = document.createElement('div')
          box.textContent = `${dist}m: ${w.meanFrames.toFixed(1)}f (${Math.round(w.meanMs)}ms · ${w.killPct.toFixed(0)}%)`
          mini.append(box)
        }
        card.append(mini)
      }

      if (b.notes) {
        const p = document.createElement('p')
        p.className = 'small'
        p.style.margin = '0'
        p.textContent = b.notes
        card.append(p)
      }

      for (const alt of b.altVariants || []) {
        const div = document.createElement('div')
        div.className = 'roze-alt'
        const strong = document.createElement('strong')
        strong.textContent = `${alt.label}: `
        div.append(strong, document.createTextNode(alt.attachments ? alt.attachments.join(' / ') : alt.note))
        card.append(div)
      }

      const cmpBtn = document.createElement('button')
      cmpBtn.type = 'button'
      const inCompare = state.compareA === b.id || state.compareB === b.id
      cmpBtn.setAttribute('aria-pressed', String(inCompare))
      cmpBtn.textContent = inCompare ? 'Selected for compare' : 'Compare this build'
      cmpBtn.style.marginTop = 'auto'
      cmpBtn.onclick = () => {
        if (state.compareA !== b.id && state.compareB !== b.id) {
          state.compareA = state.compareB
          state.compareB = b.id
        }
        state.tab = 'compare'
        renderTabs()
        syncPanels()
        renderActivePanel()
      }
      card.append(cmpBtn)

      grid.append(card)
    }
    panelBuilds.append(grid)
  }

  function renderFtkPanel() {
    panelFtk.replaceChildren()
    const d = state.data
    const q = state.query.trim().toLowerCase()
    const rows = d.ftkTables.filter(r => {
      if (state.weaponClass !== 'All' && r.weaponClass !== state.weaponClass) return false
      if (!q) return true
      return `${r.weapon} ${r.buildName} ${r.weaponClass}`.toLowerCase().includes(q)
    })
    status.textContent = `FTK Matrix (${rows.length} weapons) · Weighted at ${state.strafePct}% strafing / ${100 - state.strafePct}% stationary (kill rate by attempts, mean FTK by kills).`

    const wrap = document.createElement('div')
    wrap.className = 'roze-table-wrap'
    const tbl = document.createElement('table')
    tbl.className = 'roze-table'
    const thead = document.createElement('thead')
    const hr = document.createElement('tr')
    for (const h of ['Weapon', 'Class', ...ROZE_DISTANCES.map(x => `${x} m`)]) {
      const th = document.createElement('th')
      th.textContent = h
      hr.append(th)
    }
    thead.append(hr)
    const tbody = document.createElement('tbody')
    for (const r of rows) {
      const tr = document.createElement('tr')
      const nameTd = document.createElement('td')
      const strong = document.createElement('strong')
      strong.textContent = r.weapon
      nameTd.append(strong)
      const clsTd = document.createElement('td')
      clsTd.textContent = r.weaponClass
      tr.append(nameTd, clsTd)
      for (const dist of ROZE_DISTANCES) {
        const td = document.createElement('td')
        const w = computeWeightedFtk(r.distances[dist], state.strafePct)
        if (w && w.meanFrames !== null) {
          const main = document.createElement('strong')
          main.textContent = `${w.meanFrames.toFixed(1)}f (${Math.round(w.meanMs)}ms)`
          const sub = document.createElement('span')
          sub.className = 'roze-sub'
          sub.textContent = `${w.killPct.toFixed(1)}% · ${w.stillFrames}/${w.strafeFrames}f`
          td.append(main, sub)
        } else {
          td.textContent = '—'
        }
        tr.append(td)
      }
      tbody.append(tr)
    }
    tbl.append(thead, tbody)
    wrap.append(tbl)
    panelFtk.append(wrap)
  }

  function renderMovingAdsPanel() {
    panelMoving.replaceChildren()
    const d = state.data
    const rows = filterMovingAds(d.movingAdsByWeapon, { weaponClass: state.weaponClass, query: state.query })
    status.textContent = `Moving ADS Hitrate (0.32° vs 0.22°): 45-automatic summary + ${rows.length} weapon rows.`

    const sumTitle = document.createElement('h4')
    sumTitle.textContent = 'All 45 Automatics — Average Strafing Hitrate (100k 8-round bursts)'
    sumTitle.style.margin = '10px 0 6px'

    const sumWrap = document.createElement('div')
    sumWrap.className = 'roze-table-wrap'
    const sumTbl = document.createElement('table')
    sumTbl.className = 'roze-table'
    sumTbl.innerHTML = '<thead><tr><th>Range</th><th>0.32°</th><th>0.22°</th><th>Gain (pp)</th><th>Guns improved</th></tr></thead>'
    const sumBody = document.createElement('tbody')
    for (const s of d.movingSpreadSummary) {
      const tr = document.createElement('tr')
      const cells = [`${s.rangeM} m`, `${s.spread032Pct.toFixed(1)}%`, `${s.spread022Pct.toFixed(1)}%`]
      for (const c of cells) {
        const td = document.createElement('td')
        td.textContent = c
        tr.append(td)
      }
      const gainTd = document.createElement('td')
      const badge = document.createElement('span')
      badge.className = 'roze-gain' + (s.gainPp >= 4.5 ? ' roze-gain-hi' : '')
      badge.textContent = `+${s.gainPp.toFixed(1)} pp`
      gainTd.append(badge)
      const impTd = document.createElement('td')
      impTd.textContent = `${s.gunsImproved} / ${s.totalGuns}`
      tr.append(gainTd, impTd)
      sumBody.append(tr)
    }
    sumTbl.append(sumBody)
    sumWrap.append(sumTbl)

    const wTitle = document.createElement('h4')
    wTitle.textContent = 'Moving ADS Hitrate by Weapon (0.32° / 0.22° & Gain Delta)'
    wTitle.style.margin = '16px 0 6px'

    const wWrap = document.createElement('div')
    wWrap.className = 'roze-table-wrap'
    const wTbl = document.createElement('table')
    wTbl.className = 'roze-table'
    const wHead = document.createElement('thead')
    const wHr = document.createElement('tr')
    for (const h of ['Weapon', 'Class', ...ROZE_MOVING_DISTANCES.map(x => `${x} m`)]) {
      const th = document.createElement('th')
      th.textContent = h
      wHr.append(th)
    }
    wHead.append(wHr)
    const wBody = document.createElement('tbody')
    for (const r of rows) {
      const tr = document.createElement('tr')
      const tdName = document.createElement('td')
      const st = document.createElement('strong')
      st.textContent = r.weapon
      tdName.append(st)
      const tdCls = document.createElement('td')
      tdCls.textContent = r.weaponClass
      tr.append(tdName, tdCls)
      for (const dist of ROZE_MOVING_DISTANCES) {
        const td = document.createElement('td')
        const v = r.byRange[dist]
        td.append(document.createTextNode(`${v.spread032Pct.toFixed(1)}% → ${v.spread022Pct.toFixed(1)}%`))
        const badge = document.createElement('span')
        badge.className = 'roze-gain' + (v.gainPp >= 6 ? ' roze-gain-hi' : '')
        badge.textContent = `+${v.gainPp.toFixed(1)}`
        td.append(badge)
        tr.append(td)
      }
      wBody.append(tr)
    }
    wTbl.append(wHead, wBody)
    wWrap.append(wTbl)

    panelMoving.append(sumTitle, sumWrap, wTitle, wWrap)
  }

  function renderComparePanel() {
    panelCompare.replaceChildren()
    const d = state.data
    const byId = new Map(d.builds.map(b => [b.id, b]))
    if (!byId.has(state.compareA)) state.compareA = d.builds[0]?.id || ''
    if (!byId.has(state.compareB)) state.compareB = d.builds[1]?.id || ''

    const presets = document.createElement('div')
    presets.className = 'roze-presets'
    presets.setAttribute('role', 'group')
    presets.setAttribute('aria-label', 'Quick comparison presets')
    for (const [label, idA, idB] of [
      ['M4A1 vs AK-205', 'carbines-m4a1', 'carbines-ak-205'],
      ['B36A4 vs L85A3', 'ars-b36a4', 'ars-l85a3'],
      ['M433 vs VCR-2', 'ars-m433', 'ars-vcr-2'],
      ['PP-19 vs PW5A3', 'smgs-pp-19', 'smgs-pw5a3'],
      ['RPK-74M vs KTS100 MK8', 'lmgs-rpk-74m', 'lmgs-kts100-mk8'],
      ['LMR27 vs SVK-8.6', 'dmrs-lmr27', 'dmrs-svk-8-6']
    ]) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.textContent = label
      btn.onclick = () => {
        if (byId.has(idA)) state.compareA = idA
        if (byId.has(idB)) state.compareB = idB
        renderComparePanel()
      }
      presets.append(btn)
    }

    const selBar = document.createElement('div')
    selBar.className = 'roze-compare-bar'
    const mkSel = (id, labelTxt, currentVal, onChange) => {
      const lbl = document.createElement('label')
      lbl.textContent = labelTxt + ' '
      const sel = document.createElement('select')
      sel.id = id
      for (const b of d.builds) sel.add(new Option(`${b.name} (${b.weaponClass} · ${b.rpm} RPM)`, b.id))
      sel.value = currentVal
      sel.onchange = () => { onChange(sel.value); renderComparePanel() }
      lbl.append(sel)
      return lbl
    }
    selBar.append(
      mkSel('roze-compare-a', 'Build A', state.compareA, v => { state.compareA = v }),
      mkSel('roze-compare-b', 'Build B', state.compareB, v => { state.compareB = v })
    )

    panelCompare.append(presets, selBar)

    const cmp = compareBuilds(byId.get(state.compareA), byId.get(state.compareB), state.ftkById, state.strafePct)
    if (cmp) {
      status.textContent = `Comparing ${cmp.a.name} vs ${cmp.b.name} at ${state.strafePct}% strafing / ${100 - state.strafePct}% stationary.`

      const specWrap = document.createElement('div')
      specWrap.className = 'roze-table-wrap'
      const specTbl = document.createElement('table')
      specTbl.className = 'roze-table'
      specTbl.innerHTML = `<thead><tr><th>Metric</th><th>${cmp.a.name}</th><th>${cmp.b.name}</th><th>Delta (A − B)</th></tr></thead>`
      const sb = document.createElement('tbody')
      const addRow = (metric, valA, valB, deltaText, cls = '') => {
        const tr = document.createElement('tr')
        for (const [idx, v] of [metric, valA, valB, deltaText].entries()) {
          const td = document.createElement('td')
          td.textContent = v
          if (idx === 3 && cls) td.className = cls
          tr.append(td)
        }
        sb.append(tr)
      }
      addRow('Class', cmp.a.weaponClass, cmp.b.weaponClass, cmp.a.weaponClass === cmp.b.weaponClass ? 'Same' : 'Cross-class')
      addRow('RPM', `${cmp.a.rpm}`, `${cmp.b.rpm}`, `${cmp.rpmDelta > 0 ? '+' : ''}${cmp.rpmDelta} RPM`)
      addRow('ADS Time', `${cmp.a.adsMs} ms`, `${cmp.b.adsMs} ms`, `${cmp.adsDelta > 0 ? '+' : ''}${cmp.adsDelta} ms`, cmp.adsDelta < 0 ? 'roze-better' : (cmp.adsDelta > 0 ? 'roze-worse' : ''))
      addRow('Moving Spread', `${cmp.a.movingSpreadDeg.toFixed(2)}°`, `${cmp.b.movingSpreadDeg.toFixed(2)}°`, `${cmp.spreadDelta > 0 ? '+' : ''}${cmp.spreadDelta.toFixed(2)}°`, cmp.spreadDelta < 0 ? 'roze-better' : (cmp.spreadDelta > 0 ? 'roze-worse' : ''))
      addRow('Attachments', cmp.a.attachments.join(' / '), cmp.b.attachments.join(' / '), `${cmp.sharedAttachments.length} shared`)

      for (const row of cmp.distances) {
        const aTxt = row.a?.meanFrames != null ? `${row.a.meanFrames.toFixed(1)}f (${Math.round(row.a.meanMs)}ms · ${row.a.killPct.toFixed(1)}%)` : 'No ADS FTK row'
        const bTxt = row.b?.meanFrames != null ? `${row.b.meanFrames.toFixed(1)}f (${Math.round(row.b.meanMs)}ms · ${row.b.killPct.toFixed(1)}%)` : 'No ADS FTK row'
        const dTxt = row.msDelta != null
          ? `${row.msDelta > 0 ? '+' : ''}${Math.round(row.msDelta)} ms · ${row.killDelta > 0 ? '+' : ''}${row.killDelta.toFixed(1)} pp`
          : '—'
        addRow(`FTK @ ${row.distance} m`, aTxt, bTxt, dTxt, row.msDelta != null ? (row.msDelta < -5 ? 'roze-better' : (row.msDelta > 5 ? 'roze-worse' : '')) : '')
      }
      specTbl.append(sb)
      specWrap.append(specTbl)
      panelCompare.append(specWrap)
    }

    // Dedicated ROZE variant matchup tables from the doc
    const featHead = document.createElement('h4')
    featHead.textContent = 'ROZE Documented Variant & Matchup Tables (M433, M4A1 vs AK-205, PP-19 30 vs 20 Fast, RPK-74M 30 vs 45, DMRs)'
    featHead.style.margin = '18px 0 8px'
    panelCompare.append(featHead)

    for (const fc of d.featuredComparisons) {
      const det = document.createElement('details')
      det.style.marginBottom = '8px'
      if (fc.id.includes('m433') || fc.id.includes('pp-19') || fc.id.includes('rpk') || fc.title.includes('AK-205')) {
        det.open = true
      }
      const sum = document.createElement('summary')
      sum.textContent = `${fc.title} (${fc.weaponClass})`
      det.append(sum)
      if (fc.caption) {
        const cap = document.createElement('p')
        cap.className = 'small'
        cap.textContent = fc.caption
        det.append(cap)
      }
      const tw = document.createElement('div')
      tw.className = 'roze-table-wrap'
      const tbl = document.createElement('table')
      tbl.className = 'roze-table'
      const th = document.createElement('thead')
      const htr = document.createElement('tr')
      for (const h of fc.headers) {
        const thCell = document.createElement('th')
        thCell.textContent = h
        htr.append(thCell)
      }
      th.append(htr)
      const tb = document.createElement('tbody')
      for (const r of fc.rows) {
        const tr = document.createElement('tr')
        for (const c of r) {
          const td = document.createElement('td')
          td.textContent = c
          tr.append(td)
        }
        tb.append(tr)
      }
      tbl.append(th, tb)
      tw.append(tbl)
      det.append(tw)
      panelCompare.append(det)
    }
  }

  function renderActivePanel() {
    if (!state.data) return
    if (state.tab === 'builds') renderBuildsPanel()
    else if (state.tab === 'ftk') renderFtkPanel()
    else if (state.tab === 'moving') renderMovingAdsPanel()
    else if (state.tab === 'compare') renderComparePanel()
  }

  searchInput.addEventListener('input', () => {
    state.query = searchInput.value
    renderActivePanel()
  })
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Escape' && searchInput.value) {
      e.preventDefault()
      searchInput.value = ''
      state.query = ''
      renderActivePanel()
    }
  })
  slider.addEventListener('input', () => {
    state.strafePct = Number(slider.value)
    const txt = `${state.strafePct}% strafing / ${100 - state.strafePct}% stationary`
    sliderOut.textContent = txt
    slider.setAttribute('aria-valuetext', txt)
    renderActivePanel()
  })

  renderClassButtons()
  renderTabs()
  syncPanels()

  fetch(ROZE_DATA_URL)
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() })
    .then(data => {
      state.data = data
      state.ftkById = new Map(data.ftkTables.map(r => [r.id, r]))
      const tc = data.testConditions
      condBody.textContent = `${tc.convention}. ${tc.tickRateHz} Hz mean FTK, stopping after ${tc.shotLimit}. ${tc.attemptsPerStance.toLocaleString()} stationary + ${tc.attemptsPerStance.toLocaleString()} strafing attempts per build/distance against a ${tc.targetHp} HP stationary exposed target (${tc.reticleStart}). ${tc.weightingRule} ${tc.recoilModel} Omits: ${tc.omissions.join(', ')}. ${tc.opticAssumption}`
      renderActivePanel()
    })
    .catch(() => {
      status.textContent = 'ROZE 2.1.3.0 dataset unavailable. Reconnect once to cache offline files.'
    })
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountRozeExplorer, { once: true })
  } else {
    mountRozeExplorer()
  }
}

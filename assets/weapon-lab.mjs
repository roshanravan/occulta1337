/**
 * CP07 — Weapon Intelligence Lab normalized calculation, comparison, attachment delta,
 * discrete damage-falloff chart, provenance audit, and custom sheet backup engine.
 *
 * Guardrail: ships ZERO unverified numerical weapon presets. All numerical inputs are
 * user-entered manual observations or explicitly imported custom sheets.
 */
import { dps, gameTravelMs, magazine, stk, sustainedDps, ttk } from './math.mjs'

export const WEAPON_SHEET_SCHEMA = 'occulta.weapon-sheet.v1'
export const WEAPON_SHEET_STORAGE_KEY = 'occulta-weapon-lab-sheets-v1'

export const CP07_SOURCE_AUDIT = Object.freeze([
  {
    id: 'skhmt-bf6stats',
    name: 'Skhmt/bf6stats',
    url: 'https://github.com/Skhmt/bf6stats',
    codeLicense: 'MIT',
    datasetRights: 'Unconfirmed upstream spreadsheet provenance',
    patchCurrency: 'Last pushed 2025-11-12 (stale vs Season 5 v2.1.3.0)',
    gateStatus: 'Gated — stale patch & provenance review'
  },
  {
    id: 'bdeland-bf6-guns',
    name: 'bdeland/bf6_guns',
    url: 'https://github.com/bdeland/bf6_guns',
    codeLicense: 'MIT',
    datasetRights: 'Unconfirmed community spreadsheet rights (31 firearms)',
    patchCurrency: 'Last pushed 2025-10-21 (stale vs Season 5 v2.1.3.0)',
    gateStatus: 'Gated — stale patch & dataset rights review'
  },
  {
    id: 'raymdl-analyzer',
    name: 'raymdl/BF6-Weapon-Analyzer',
    url: 'https://raymdl.github.io/BF6-Weapon-Analyzer/',
    codeLicense: 'None declared (all rights reserved)',
    datasetRights: 'Frosty / Sym.gg provenance — no redistribution grant',
    patchCurrency: 'Active Dec 2026 (Season 5 v2.1.3.0)',
    gateStatus: 'Gated — no redistribution license'
  },
  {
    id: 'sym-dr-smiley',
    name: 'Sym.gg & Dr. Smiley Henry Simulator',
    url: 'https://drsmileyhenry.github.io/Dr.-Smiley-Henry-BF6-ADS-Spread-Simulator/',
    codeLicense: 'External web resource',
    datasetRights: 'Reference-only — no bulk redistribution grant',
    patchCurrency: 'External simulator; verify stated patch version',
    gateStatus: 'Reference-only — never scraped or mirrored'
  }
])

const finitePos = v => Number.isFinite(v) && v > 0
const finiteNonNeg = v => Number.isFinite(v) && v >= 0

export function applyAttachmentModifiers(base, mods = {}) {
  const rpmPct = Number.isFinite(mods.rpmDeltaPct) ? Math.max(-50, Math.min(50, mods.rpmDeltaPct)) : 0
  const velPct = Number.isFinite(mods.velocityDeltaPct) ? Math.max(-50, Math.min(100, mods.velocityDeltaPct)) : 0
  const magDelta = Number.isFinite(mods.magDelta) ? Math.trunc(mods.magDelta) : 0
  const reloadPct = Number.isFinite(mods.reloadDeltaPct) ? Math.max(-50, Math.min(100, mods.reloadDeltaPct)) : 0

  const effectiveRpm = finitePos(base.rpm) ? base.rpm * (1 + rpmPct / 100) : null
  const effectiveVelocity = finitePos(base.velocity) ? base.velocity * (1 + velPct / 100) : null
  const effectiveMag = finitePos(base.mag) ? Math.max(1, Math.trunc(base.mag) + magDelta) : null
  const effectiveReload = finiteNonNeg(base.reload) ? Math.max(0, base.reload * (1 + reloadPct / 100)) : null

  return {
    rpm: effectiveRpm,
    velocity: effectiveVelocity,
    mag: effectiveMag,
    reload: effectiveReload,
    handlingNote: String(mods.handlingNote || '').trim().slice(0, 140)
  }
}

export function evaluateWeaponConfig(config) {
  if (!config || typeof config !== 'object') return null
  const name = String(config.name || '').trim().slice(0, 80)
  if (!name) return null
  const targetHp = finitePos(config.targetHp) ? config.targetHp : 100
  const damage = Number(config.damage)
  const eff = applyAttachmentModifiers(
    {
      rpm: Number(config.rpm),
      velocity: Number(config.velocity),
      mag: Number(config.mag),
      reload: Number(config.reload)
    },
    config.modifiers || {}
  )
  if (!finitePos(damage) || !finitePos(eff.rpm)) return null

  const shots = stk(targetHp, damage)
  const ttkMs = shots === null ? null : ttk(eff.rpm, shots)
  const rawDps = dps(damage, eff.rpm)
  const sustDps = eff.mag !== null && eff.reload !== null
    ? sustainedDps(damage, eff.rpm, eff.mag, eff.reload)
    : null
  const magKills = eff.mag !== null && shots !== null ? magazine(eff.mag, shots) : null
  const travel = eff.velocity !== null ? {
    m25: gameTravelMs(25, eff.velocity),
    m50: gameTravelMs(50, eff.velocity),
    m100: gameTravelMs(100, eff.velocity)
  } : null

  return {
    name,
    category: String(config.category || 'Manual observation').trim().slice(0, 48),
    provenance: 'manual_user_observation',
    patch: String(config.patch || 'Unverified / user-entered').trim().slice(0, 40),
    targetHp,
    damage,
    effectiveRpm: eff.rpm,
    effectiveMag: eff.mag,
    effectiveReload: eff.reload,
    effectiveVelocity: eff.velocity,
    handlingNote: eff.handlingNote,
    shotsToKill: shots,
    ttkMs,
    dps: rawDps,
    sustainedDps: sustDps,
    magEliminations: magKills,
    travelMs: travel
  }
}

export function validateWeaponSheetImport(raw) {
  if (!raw || typeof raw !== 'object' || raw.schemaVersion !== WEAPON_SHEET_SCHEMA) return null
  if (!Array.isArray(raw.configs) || raw.configs.length === 0 || raw.configs.length > 20) return null
  const out = []
  for (const item of raw.configs) {
    if (!item || typeof item !== 'object') return null
    if (item.provenance && item.provenance !== 'manual_user_observation') return null
    const clean = {
      name: String(item.name || '').trim().slice(0, 80),
      category: String(item.category || 'Manual observation').trim().slice(0, 48),
      patch: String(item.patch || 'User-entered').trim().slice(0, 40),
      damage: Number(item.damage),
      rpm: Number(item.rpm),
      mag: Number(item.mag),
      reload: Number(item.reload),
      velocity: Number(item.velocity),
      targetHp: Number.isFinite(Number(item.targetHp)) && Number(item.targetHp) > 0 ? Number(item.targetHp) : 100,
      modifiers: {
        rpmDeltaPct: Number.isFinite(Number(item.modifiers?.rpmDeltaPct)) ? Number(item.modifiers.rpmDeltaPct) : 0,
        velocityDeltaPct: Number.isFinite(Number(item.modifiers?.velocityDeltaPct)) ? Number(item.modifiers.velocityDeltaPct) : 0,
        magDelta: Number.isFinite(Number(item.modifiers?.magDelta)) ? Math.trunc(Number(item.modifiers.magDelta)) : 0,
        reloadDeltaPct: Number.isFinite(Number(item.modifiers?.reloadDeltaPct)) ? Number(item.modifiers.reloadDeltaPct) : 0,
        handlingNote: String(item.modifiers?.handlingNote || '').trim().slice(0, 140)
      }
    }
    if (!evaluateWeaponConfig(clean)) return null
    out.push(clean)
  }
  return out
}

export function buildFalloffPoints(observations, rpm, targetHp = 100) {
  if (!Array.isArray(observations) || !finitePos(rpm) || !finitePos(targetHp)) return []
  return observations
    .map(o => ({ distance: Number(o?.distance), damage: Number(o?.damage) }))
    .filter(o => finiteNonNeg(o.distance) && finitePos(o.damage))
    .sort((a, b) => a.distance - b.distance)
    .map(o => {
      const shots = stk(targetHp, o.damage)
      return {
        distance: o.distance,
        damage: o.damage,
        shotsToKill: shots,
        ttkMs: shots === null ? null : ttk(rpm, shots)
      }
    })
}

function mountWeaponLab() {
  const section = document.getElementById('weapon-intelligence')
  if (!section || document.getElementById('weapon-lab-workbench')) return

  const card = document.createElement('article')
  card.className = 'card'
  card.id = 'weapon-lab-workbench'

  const h3 = document.createElement('h3')
  h3.textContent = 'Normalized Weapon Comparison & Attachment Workbench (Manual Inputs)'
  const intro = document.createElement('p')
  intro.textContent = 'Compare up to four user-entered weapon configurations side-by-side with attachment deltas, sustained DPS, projectile travel times, and a discrete damage/TTK chart. Ships with zero unverified presets.'

  const form = document.createElement('form')
  form.id = 'wl-form'
  form.className = 'grid'

  const mkField = (labelText, name, type, attrs = {}) => {
    const label = document.createElement('label')
    label.textContent = labelText + ' '
    const input = document.createElement('input')
    input.name = name
    input.type = type
    for (const [k, v] of Object.entries(attrs)) input.setAttribute(k, String(v))
    label.append(input)
    return label
  }

  form.append(
    mkField('Configuration label', 'name', 'text', { maxlength: 80, required: '', placeholder: 'e.g. Measured Carbine A' }),
    mkField('Patch / test note', 'patch', 'text', { maxlength: 40, placeholder: 'e.g. Manual firing range' }),
    mkField('Damage per hit', 'damage', 'number', { min: 0.01, step: 'any', required: '', placeholder: '25' }),
    mkField('Base RPM', 'rpm', 'number', { min: 1, step: 'any', required: '', placeholder: '750' }),
    mkField('Magazine capacity', 'mag', 'number', { min: 1, step: 1, placeholder: '30' }),
    mkField('Reload interval (s)', 'reload', 'number', { min: 0, step: 'any', placeholder: '2.1' }),
    mkField('Muzzle velocity (m/s)', 'velocity', 'number', { min: 1, step: 'any', placeholder: '720' }),
    mkField('Attachment RPM delta (%)', 'rpmDeltaPct', 'number', { min: -50, max: 50, step: 'any', value: 0 }),
    mkField('Attachment velocity delta (%)', 'velocityDeltaPct', 'number', { min: -50, max: 100, step: 'any', value: 0 }),
    mkField('Attachment mag delta (rounds)', 'magDelta', 'number', { min: -30, max: 100, step: 1, value: 0 }),
    mkField('Recoil / spread observation', 'handlingNote', 'text', { maxlength: 140, placeholder: 'Optional qualitative note' })
  )

  const btnRow = document.createElement('div')
  btnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px'
  const addBtn = document.createElement('button')
  addBtn.type = 'submit'
  addBtn.textContent = 'Add manual configuration'
  const exportBtn = document.createElement('button')
  exportBtn.id = 'wl-export'
  exportBtn.type = 'button'
  exportBtn.textContent = 'Export custom sheets (JSON)'
  const importLabel = document.createElement('label')
  importLabel.textContent = 'Import custom sheets (JSON) '
  const importInput = document.createElement('input')
  importInput.id = 'wl-import'
  importInput.type = 'file'
  importInput.accept = 'application/json,.json'
  importLabel.append(importInput)
  const clearBtn = document.createElement('button')
  clearBtn.id = 'wl-clear'
  clearBtn.type = 'button'
  clearBtn.textContent = 'Clear custom sheets'
  btnRow.append(addBtn, exportBtn, clearBtn)
  form.append(btnRow)

  const status = document.createElement('p')
  status.id = 'wl-status'
  status.setAttribute('role', 'status')
  status.className = 'small'

  const tableWrap = document.createElement('div')
  tableWrap.id = 'wl-comparison'

  const chartWrap = document.createElement('div')
  chartWrap.id = 'wl-chart-wrap'

  const auditDetails = document.createElement('details')
  auditDetails.id = 'wl-source-audit'
  auditDetails.style.marginTop = '14px'
  const auditSum = document.createElement('summary')
  auditSum.textContent = 'CP07 source licensing & patch-currency audit (4 external references gated)'
  const auditTable = document.createElement('table')
  auditTable.style.cssText = 'width:100%;text-align:left;margin-top:8px'
  const thead = document.createElement('thead')
  thead.innerHTML = '<tr><th>Source</th><th>Code license</th><th>Dataset rights</th><th>Patch status</th><th>Gate</th></tr>'
  const tbody = document.createElement('tbody')
  for (const s of CP07_SOURCE_AUDIT) {
    const tr = document.createElement('tr')
    const td1 = document.createElement('td')
    const a = document.createElement('a')
    a.href = s.url
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.textContent = s.name
    td1.append(a)
    for (const txt of [s.codeLicense, s.datasetRights, s.patchCurrency, s.gateStatus]) {
      const td = document.createElement('td')
      td.textContent = txt
      tr.append(td)
    }
    tr.prepend(td1)
    tbody.append(tr)
  }
  auditTable.append(thead, tbody)
  auditDetails.append(auditSum, auditTable)

  card.append(h3, intro, form, importLabel, status, tableWrap, chartWrap, auditDetails)
  section.append(card)

  let configs = []
  try {
    const saved = JSON.parse(localStorage.getItem(WEAPON_SHEET_STORAGE_KEY) || 'null')
    const valid = validateWeaponSheetImport(saved)
    if (valid) configs = valid
  } catch {}

  function save() {
    try {
      localStorage.setItem(WEAPON_SHEET_STORAGE_KEY, JSON.stringify({ schemaVersion: WEAPON_SHEET_SCHEMA, configs }))
      return true
    } catch {
      return false
    }
  }

  function render() {
    tableWrap.replaceChildren()
    chartWrap.replaceChildren()
    if (!configs.length) {
      const empty = document.createElement('p')
      empty.className = 'small'
      empty.textContent = 'No manual configurations added yet. Enter your own in-game firing range observations above to compare TTK, sustained DPS, and travel times.'
      tableWrap.append(empty)
      return
    }

    const evaluated = configs.map(c => evaluateWeaponConfig(c)).filter(Boolean)
    const tbl = document.createElement('table')
    tbl.style.cssText = 'width:100%;text-align:left;margin-top:10px'
    const th = document.createElement('thead')
    th.innerHTML = '<tr><th>Config</th><th>Eff. RPM</th><th>STK (100 HP)</th><th>TTK</th><th>DPS</th><th>Sust. DPS</th><th>50m Travel</th><th>Action</th></tr>'
    const tb = document.createElement('tbody')
    evaluated.forEach((ev, idx) => {
      const tr = document.createElement('tr')
      const cells = [
        `${ev.name} (${ev.patch})`,
        ev.effectiveRpm.toFixed(0),
        ev.shotsToKill === null ? '—' : String(ev.shotsToKill),
        ev.ttkMs === null ? '—' : `${ev.ttkMs.toFixed(1)} ms`,
        ev.dps === null ? '—' : ev.dps.toFixed(1),
        ev.sustainedDps === null ? '—' : ev.sustainedDps.toFixed(1),
        ev.travelMs ? `${ev.travelMs.m50.toFixed(1)} ms` : '—'
      ]
      for (const c of cells) {
        const td = document.createElement('td')
        td.textContent = c
        tr.append(td)
      }
      const actTd = document.createElement('td')
      const del = document.createElement('button')
      del.type = 'button'
      del.textContent = 'Remove'
      del.setAttribute('aria-label', `Remove ${ev.name}`)
      del.onclick = () => {
        configs.splice(idx, 1)
        save()
        status.textContent = `Removed ${ev.name}.`
        render()
      }
      actTd.append(del)
      tr.append(actTd)
      tb.append(tr)
    })
    tbl.append(th, tb)
    tableWrap.append(tbl)

    // Render accessible SVG TTK bar chart (lower ms = faster theoretical TTK)
    const maxTtk = Math.max(...evaluated.map(e => e.ttkMs || 0), 1)
    const ns = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(ns, 'svg')
    svg.id = 'weapon-lab-svg'
    svg.setAttribute('role', 'img')
    svg.setAttribute('aria-label', 'Theoretical TTK comparison chart for user-entered manual configurations')
    const h = 36 + evaluated.length * 36
    svg.setAttribute('viewBox', `0 0 560 ${h}`)
    svg.style.cssText = 'width:100%;max-width:560px;margin-top:12px;border:1px solid var(--line);border-radius:8px;background:var(--bg)'
    evaluated.forEach((ev, i) => {
      const y = 16 + i * 36
      const lbl = document.createElementNS(ns, 'text')
      lbl.setAttribute('x', '10')
      lbl.setAttribute('y', String(y + 14))
      lbl.setAttribute('fill', 'currentColor')
      lbl.setAttribute('font-size', '12')
      lbl.textContent = `${ev.name.slice(0, 22)}: ${ev.ttkMs === null ? 'n/a' : ev.ttkMs.toFixed(1) + ' ms'}`
      const bar = document.createElementNS(ns, 'rect')
      bar.setAttribute('x', '220')
      bar.setAttribute('y', String(y + 2))
      bar.setAttribute('width', String(Math.max(8, Math.round(((ev.ttkMs || 0) / maxTtk) * 320))))
      bar.setAttribute('height', '16')
      bar.setAttribute('rx', '3')
      bar.setAttribute('fill', i % 2 === 0 ? '#ff9854' : '#649ce5')
      svg.append(lbl, bar)
    })
    chartWrap.append(svg)
  }

  form.addEventListener('submit', e => {
    e.preventDefault()
    if (configs.length >= 4) {
      status.textContent = 'Compare up to 4 configurations at a time. Remove one first.'
      return
    }
    const fd = new FormData(form)
    const num = k => (fd.get(k) === '' || fd.get(k) === null ? NaN : Number(fd.get(k)))
    const entry = {
      name: String(fd.get('name') || '').trim(),
      patch: String(fd.get('patch') || 'Manual firing range').trim(),
      damage: num('damage'),
      rpm: num('rpm'),
      mag: num('mag'),
      reload: num('reload'),
      velocity: num('velocity'),
      targetHp: 100,
      modifiers: {
        rpmDeltaPct: Number.isFinite(num('rpmDeltaPct')) ? num('rpmDeltaPct') : 0,
        velocityDeltaPct: Number.isFinite(num('velocityDeltaPct')) ? num('velocityDeltaPct') : 0,
        magDelta: Number.isFinite(num('magDelta')) ? Math.trunc(num('magDelta')) : 0,
        reloadDeltaPct: 0,
        handlingNote: String(fd.get('handlingNote') || '').trim()
      }
    }
    if (!evaluateWeaponConfig(entry)) {
      status.textContent = 'Enter a valid label, positive damage, and positive RPM.'
      return
    }
    configs.push(entry)
    status.textContent = save()
      ? `Added "${entry.name}" (manual observation saved locally).`
      : `Added "${entry.name}" (session only; local storage unavailable).`
    form.reset()
    render()
  })

  exportBtn.onclick = () => {
    const payload = JSON.stringify({ schemaVersion: WEAPON_SHEET_SCHEMA, configs }, null, 2)
    const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'occulta-weapon-sheets.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    status.textContent = 'Exported custom manual weapon sheets.'
  }

  importInput.onchange = async e => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      if (f.size > 500000) throw Error()
      const parsed = validateWeaponSheetImport(JSON.parse(await f.text()))
      if (!parsed) throw Error()
      configs = parsed.slice(0, 4)
      save()
      status.textContent = `Imported ${configs.length} manual observation sheet(s).`
      render()
    } catch {
      status.textContent = 'Invalid weapon sheet JSON; existing configurations unchanged.'
    } finally {
      e.target.value = ''
    }
  }

  clearBtn.onclick = () => {
    configs = []
    save()
    status.textContent = 'Cleared custom manual weapon sheets.'
    render()
  }

  render()
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountWeaponLab, { once: true })
  } else {
    mountWeaponLab()
  }
}

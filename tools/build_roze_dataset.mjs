/**
 * Deterministic parser: ingests docs/research/roze-bf6-2.1.3.0-builds.md
 * and emits versioned, provenance-tagged data/roze-builds-2.1.3.0.json.
 * Normalizes CRLF/LF for cross-platform reproducibility.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const normalizeLF = s => String(s ?? '').replace(/\r\n?/g, '\n')

const cleanMd = s => String(s || '')
  .replace(/\\([+.<>-])/g, '$1')
  .replace(/\*\*/g, '')
  .replace(/\s+/g, ' ')
  .trim()

const slugify = s => String(s || '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')

function parseMdTable(lines, startIdx) {
  const rows = []
  let i = startIdx
  while (i < lines.length && lines[i].trim().startsWith('|')) {
    const rawCells = lines[i].trim().replace(/^\||\|$/g, '').split('|').map(c => cleanMd(c))
    rows.push(rawCells)
    i++
  }
  if (rows.length < 2) return { headers: [], data: [], endIdx: i }
  const headers = rows[0]
  const data = rows.slice(2).filter(r => r.some(Boolean))
  return { headers, data, endIdx: i }
}

function parseKillPct(raw) {
  const s = cleanMd(raw)
  if (/^<\s*1%$/.test(s)) return { display: '<1%', value: 0.5, lessThanOne: true }
  const n = Number(s.replace('%', ''))
  return { display: `${n}%`, value: n, lessThanOne: false }
}

function parseFtkCell(cell) {
  // Format: "31.8 / 36.0 93% / 89%" or "62.2 / 62.3 1% / <1%"
  const m = cleanMd(cell).match(/^([0-9.]+)\s*\/\s*([0-9.]+)\s+(<?[0-9.]+%)\s*\/\s*(<?[0-9.]+%)$/)
  if (!m) return null
  const stillKill = parseKillPct(m[3])
  const strafeKill = parseKillPct(m[4])
  return {
    stillFrames: Number(m[1]),
    strafeFrames: Number(m[2]),
    stillKillPct: stillKill.value,
    stillKillDisplay: stillKill.display,
    strafeKillPct: strafeKill.value,
    strafeKillDisplay: strafeKill.display
  }
}

const FTK_CLASS_MAP = {
  'Assault rifles': 'ARs',
  'Carbines': 'Carbines',
  'SMGs': 'SMGs',
  'LMGs on Support': 'LMGs',
  'DMRs': 'DMRs'
}

// Match FTK row labels to build card names cleanly
const FTK_TO_BUILD_ALIAS = {
  'SOR-556': 'SOR-556 Mk2',
  'M16 burst': 'M16A4, burst',
  'M16 auto': 'M16A4, full auto',
  'GRT burst': 'GRT-BC, burst',
  'GRT auto': 'GRT-BC, full auto',
  'SL9 burst': 'SL9, burst',
  'SL9 auto': 'SL9, full auto',
  'KTS100': 'KTS100 MK8',
  'VSSM auto': 'VSSM, full auto'
}

const HITRATE_TO_CLASS = {
  B36A4: 'ARs', EF88: 'ARs', L85A3: 'ARs', 'SOR-556': 'ARs', 'Mk 24': 'ARs', AK4D: 'ARs',
  'TR-7': 'ARs', M433: 'ARs', 'VCR-2': 'ARs', 'KORD 6P67': 'ARs', 'M16 auto': 'ARs', 'NVO-228E': 'ARs',
  M4A1: 'Carbines', 'BROD 3': 'Carbines', 'QBZ-192': 'Carbines', 'GRT auto': 'Carbines',
  M277: 'Carbines', 'M417 A2': 'Carbines', 'SOR-300SC': 'Carbines', 'SG 553R': 'Carbines',
  NSW4: 'Carbines', 'AK-205': 'Carbines',
  SGX: 'SMGs', PW5A3: 'SMGs', 'PP-19': 'SMGs', 'SCW-10': 'SMGs', RSPR: 'SMGs', KV9: 'SMGs',
  CZ3A1: 'SMGs', 'USG-90': 'SMGs', PW7A2: 'SMGs', 'UMG-40': 'SMGs', 'SL9 auto': 'SMGs',
  'DRS-IAR': 'LMGs', RPKM: 'LMGs', KTS100: 'LMGs', 'RPK-74M': 'LMGs', L110: 'LMGs',
  M123K: 'LMGs', M250: 'LMGs', 'M/60': 'LMGs', M240L: 'LMGs', 'M121 A2': 'LMGs', Z84M: 'LMGs',
  VSSM: 'DMRs'
}

export function buildRozeDataset() {
  const raw = normalizeLF(readFileSync(path.join(ROOT, 'docs', 'research', 'roze-bf6-2.1.3.0-builds.md'), 'utf8'))
  const lines = raw.split('\n')

  const movingSpreadSummary = []
  const movingAdsByWeapon = []
  const ftkTables = []
  const builds = []
  const featuredComparisons = []
  const classNotes = {}

  let mode = 'general'
  let currentClass = ''

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    // Track major sections
    if (line === '# **Frames to kill**') {
      mode = 'ftk'
      continue
    }
    if (line === '## **Test conditions**') {
      mode = 'test_conditions'
      continue
    }
    if (line === '# **ARs**') {
      mode = 'builds'
      currentClass = 'ARs'
      continue
    }
    if (line === '# **Carbines**') {
      mode = 'builds'
      currentClass = 'Carbines'
      continue
    }
    if (line === '# **SMGs**' && mode === 'builds') {
      currentClass = 'SMGs'
      continue
    }
    if (line === '# **LMGs**') {
      mode = 'builds'
      currentClass = 'LMGs'
      continue
    }
    if (line === '# **DMRs**' && mode === 'builds') {
      currentClass = 'DMRs'
      continue
    }

    // Parse Moving Spread Summary table (General section)
    if (mode === 'general' && line.startsWith('| Range | 0.32° |')) {
      const { data, endIdx } = parseMdTable(lines, i)
      for (const r of data) {
        const rangeM = Number(r[0].replace(/[^0-9.]/g, ''))
        const spread032 = Number(r[1].replace('%', ''))
        const spread022 = Number(r[2].replace('%', ''))
        const gainPp = Number(r[3].replace(/[^0-9.-]/g, ''))
        const [imp, tot] = r[4].split('/').map(x => Number(x.trim()))
        movingSpreadSummary.push({ rangeM, spread032Pct: spread032, spread022Pct: spread022, gainPp, gunsImproved: imp, totalGuns: tot })
      }
      i = endIdx - 1
      continue
    }

    // Parse Moving ADS Hitrate by weapon table (45 automatics)
    if (mode === 'general' && line.startsWith('| Full auto | 20 m |')) {
      const { headers, data, endIdx } = parseMdTable(lines, i)
      const ranges = headers.slice(1).map(h => Number(h.replace(/[^0-9]/g, '')))
      for (const r of data) {
        const weapon = r[0]
        const byRange = {}
        ranges.forEach((rm, idx) => {
          const [a, b] = r[idx + 1].split('/').map(x => Number(x.trim()))
          byRange[String(rm)] = {
            spread032Pct: a,
            spread022Pct: b,
            gainPp: Number((b - a).toFixed(1))
          }
        })
        movingAdsByWeapon.push({
          id: slugify(weapon),
          weapon,
          weaponClass: HITRATE_TO_CLASS[weapon] || 'Automatics',
          byRange
        })
      }
      i = endIdx - 1
      continue
    }

    // Parse FTK Tables
    if (mode === 'ftk') {
      const subMatch = line.match(/^#{1,2}\s+\*\*(.+?)\*\*$/)
      if (subMatch && FTK_CLASS_MAP[subMatch[1]]) {
        currentClass = FTK_CLASS_MAP[subMatch[1]]
        continue
      }
      if (line.startsWith('| Still / Strafe |')) {
        const { headers, data, endIdx } = parseMdTable(lines, i)
        const ranges = headers.slice(1).map(h => Number(h.replace(/[^0-9]/g, '')))
        for (const r of data) {
          const weapon = r[0]
          const distances = {}
          ranges.forEach((rm, idx) => {
            distances[String(rm)] = parseFtkCell(r[idx + 1])
          })
          ftkTables.push({
            id: slugify(weapon),
            weapon,
            buildName: FTK_TO_BUILD_ALIAS[weapon] || weapon,
            weaponClass: currentClass,
            distances
          })
        }
        i = endIdx - 1
        continue
      }
    }

    // Parse Builds & Featured Comparison tables
    if (mode === 'builds') {
      // Capture intro summary paragraph for each class
      if (!classNotes[currentClass] && !line.startsWith('**') && !line.startsWith('#') && !line.startsWith('|') && !line.startsWith('*')) {
        classNotes[currentClass] = cleanMd(line)
        continue
      }

      // Featured comparison tables inside Builds sections
      if (line.startsWith('|')) {
        const { headers, data, endIdx } = parseMdTable(lines, i)
        // Find nearest preceding caption/heading
        let caption = ''
        for (let back = i - 1; back >= Math.max(0, i - 6); back--) {
          const prev = lines[back].trim()
          if (!prev) continue
          if (prev.startsWith('## ')) { caption = cleanMd(prev.replace(/^##\s+/, '')); break }
          if (!prev.startsWith('|') && !prev.startsWith('**')) { caption = cleanMd(prev); break }
        }
        const FRIENDLY_COMP_TITLES = {
          'M433, 250 ms ADS': 'M433 Builds at 30 m (Moving Spread vs Recoil)',
          '20 m, M4A1': 'M4A1 / BROD 3: Hollow Point vs Standard + Violet (20 m)',
          'Mean ms / kill %': 'M4A1 vs AK-205 (20–40 m)',
          'PP-19': 'PP-19: 30 Rounds vs 20 Fast (Strafing)',
          '40 m, full auto': 'RPK-74M: 30 vs 45 Rounds (40 m Full Auto)',
          'Setup': 'LMR27 & GRT-CPS at 75 m (Max RPM)',
          'Mk 1, 257 RPM': 'Mk 1 Mod 0 at 257 RPM (75 m)'
        }
        const rawFirst = cleanMd(headers[0])
        featuredComparisons.push({
          id: slugify(`${currentClass}-${rawFirst}`),
          weaponClass: currentClass,
          title: FRIENDLY_COMP_TITLES[rawFirst] || rawFirst,
          caption,
          headers,
          rows: data
        })
        i = endIdx - 1
        continue
      }

      // Build header line: **Weapon Name**   720 RPM   250 ms ADS   0.22° moving spread[W]
      const buildMatch = line.match(/^\*\*(.+?)\*\*\s+([0-9,]+)\s*RPM\s+([0-9]+)\s*ms\s+ADS\s+([0-9.]+)°\s*moving\s+spread/i)
      if (buildMatch) {
        const name = cleanMd(buildMatch[1])
        const rpm = Number(buildMatch[2].replace(/,/g, ''))
        const adsMs = Number(buildMatch[3])
        const movingSpreadDeg = Number(buildMatch[4])

        // Next non-empty line is the slash-separated attachments list
        let j = i + 1
        while (j < lines.length && !lines[j].trim()) j++
        const attachmentsLine = cleanMd(lines[j] || '')
        const attachments = attachmentsLine.split('/').map(a => a.trim()).filter(Boolean)

        // Collect tactical notes & explicit Suppressed/Unsuppressed alt variants until next build/heading/table
        const noteLines = []
        const altVariants = []
        let k = j + 1
        while (k < lines.length) {
          const next = lines[k].trim()
          if (!next) { k++; continue }
          if (
            next.startsWith('#') ||
            next.startsWith('|') ||
            /^\*\*(.+?)\*\*\s+[0-9,]+\s*RPM/i.test(next) ||
            /^\*\*LMR27 and GRT-CPS at range\*\*/i.test(next)
          ) {
            break
          }
          const altMatch = next.match(/^\*\*(Suppressed|Unsuppressed)\*\*\s+(.+)$/i)
          if (altMatch) {
            altVariants.push({
              label: altMatch[1],
              attachments: cleanMd(altMatch[2]).split('/').map(a => a.trim()).filter(Boolean)
            })
          } else {
            // Check inline alt-variant mentions inside note paragraph
            const inlineAlt = next.match(/(.*?)\s*\*\*(Suppressed|Unsuppressed)\*\*\s+(.+)$/i)
            if (inlineAlt) {
              if (inlineAlt[1].trim()) noteLines.push(cleanMd(inlineAlt[1]))
              altVariants.push({
                label: inlineAlt[2],
                attachments: cleanMd(inlineAlt[3]).split('/').map(a => a.trim()).filter(Boolean)
              })
            } else {
              noteLines.push(cleanMd(next))
            }
          }
          k++
        }

        const notes = noteLines.join(' ')
        // Extract secondary documented variant hints (e.g. 20 rd, 45 rd, single fire, pre-ADS)
        if (/The 20 gives you 200 ms ADS|20 Fast|swap Alloy Vertical for Folding Stubby to fit the 45|For single fire, run Extended|regular 20|changing just the mag gets you 0\.13°|Light Extended, Alloy Vertical and Rail Cover/i.test(notes)) {
          const hintMatch = notes.match(/(For single fire[^.]+\.|The 20 gives you[^.]+\.|Keep Heavy Extended and swap[^.]+\.|For 0\.13° at 200 ms ADS[^.]+\.|If you can live with 15 rounds[^.]+\.|If you’re already ADSed[^.]+\.|If six full bursts are enough[^.]+\.|For 704 m\/s on burst[^.]+\.|Swap both for Light and Mag Catch[^.]+\.)/)
          if (hintMatch && !altVariants.some(v => v.label === 'Alt setup')) {
            altVariants.push({ label: 'Alt setup', note: hintMatch[1].trim() })
          }
        }

        const ftkRow = ftkTables.find(f => f.buildName === name || f.weapon === name) || null
        builds.push({
          id: slugify(`${currentClass}-${name}`),
          name,
          weaponClass: currentClass,
          rpm,
          adsMs,
          movingSpreadDeg,
          attachments,
          altVariants,
          notes,
          ftkId: ftkRow ? ftkRow.id : null
        })

        i = k - 1
      }
    }
  }

  return {
    schemaVersion: 1,
    datasetId: 'roze-bf6-2.1.3.0-builds',
    provenance: {
      source: 'ROZE Data-Optimized Weapon Builds (made for Enders)',
      sourceUrl: 'https://docs.google.com/document/d/1w4TlREPJtB2onm7HinKaBMspNcmcKlv6XJIHCpoP5Jc/edit',
      localSourceFile: 'docs/research/roze-bf6-2.1.3.0-builds.md',
      patchBaseline: 'BF6 multiplayer 2.1.3.0 (hotfixes through December 8, 2026)',
      upstreamSimReference: 'https://github.com/raymdl/BF6-Weapon-Analyzer/tree/2a6aaa7e019affca1fbd48474743623638e49c27',
      upstreamPatchRecord: 'https://github.com/raymdl/BF6-Weapon-Analyzer/blob/2a6aaa7e019affca1fbd48474743623638e49c27/data/provenance/live-baseline.json',
      licensingStatus: 'third_party_community_reference_unlicensed_upstream',
      licensingNote: 'Community simulation & build reference attributed to ROZE (made for Enders) using raymdl/BF6-Weapon-Analyzer data (no declared open-source license). Does not replace or waive OCCULTA1337 Weapon Data Policy or Sym.gg reference-only gates.'
    },
    testConditions: {
      convention: "kht's BFV chart convention",
      tickRateHz: 60,
      shotLimit: '15 shots or 1 magazine, whichever comes first',
      attemptsPerStance: 100000,
      stances: ['stationary', 'strafing'],
      targetHp: 100,
      targetState: 'Stationary, fully exposed',
      reticleStart: '90% chest / 10% head',
      defaultStrafeSplitPct: 50,
      weightingRule: 'Weight kill rates by attempts and mean FTK by successful kills.',
      recoilModel: 'PC recoil values; 80% vertical compensation, 50% predictable horizontal drift compensation, random horizontal intact; every 10 ms corrects 3% of horizontal error seen 160 ms earlier; no correction for random spread.',
      includesTravelTime: true,
      separateFromFtk: ['ADS time', 'sprint-out time'],
      omissions: ['tracking', 'sway', 'cover', 'reloads', 'aim assist', 'network delay'],
      opticAssumption: 'All builds include a 10-point optic; LMG ADS times are on Support; SMG hipfire figures are on Engineer.'
    },
    summaryCounts: {
      movingSpreadRanges: movingSpreadSummary.length,
      movingAdsWeapons: movingAdsByWeapon.length,
      ftkRows: ftkTables.length,
      builds: builds.length,
      featuredComparisons: featuredComparisons.length
    },
    classNotes,
    movingSpreadSummary,
    movingAdsByWeapon,
    ftkTables,
    builds,
    featuredComparisons
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ds = buildRozeDataset()
  const outPath = path.join(ROOT, 'data', 'roze-builds-2.1.3.0.json')
  writeFileSync(outPath, JSON.stringify(ds, null, 2) + '\n', 'utf8')
  console.log(`Built ${outPath}`, ds.summaryCounts)
}

/**
 * Deterministic build-time generator for data/occulta-knowledge-index.json.
 * Extracts strictly from verified public repository sources; never reads
 * private archives, secrets, or unverified weapon stats.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { comms } from '../assets/comms-data.mjs'
import { tips as fieldcraftTips, guides as fieldcraftGuides } from '../assets/fieldcraft-data.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const normalizeLineEndings = text => String(text ?? '').replace(/\r\n?/g, '\n')
const read = rel => normalizeLineEndings(readFileSync(path.join(ROOT, rel), 'utf8'))
const readJson = rel => JSON.parse(read(rel))

const stripTags = html => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

const extractBlockById = (html, tag, id) => {
  const re = new RegExp(`<${tag}[^>]*\\bid="${id}"[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i')
  const match = html.match(re)
  return match ? stripTags(match[1]) : ''
}

export function buildKnowledgeIndex() {
  const html = read('index.html')
  const versionMatch = html.match(/Website version ([0-9]+\.[0-9]+\.[0-9]+)/)
  const siteVersion = versionMatch ? versionMatch[1] : '5.14.0'

  const weaponCatalog = readJson('data/weapon-catalog.json')
  const rozeDataset = readJson('data/roze-builds-2.1.3.0.json')
  const mapCatalog = readJson('data/map-catalog.json')
  const legacyLoadouts = readJson('data/loadouts.json')
  const personalLoadouts = readJson('data/personal-loadouts.json')
  const gearAudit = readJson('docs/development/GEAR_AUDIT.json')
  const tracker = readJson('docs/development/SESSION_TRACKER.json')
  const weaponPolicy = read('docs/weapon-data-policy.md').trim()
  const publicAddress = read('docs/public-address.md').trim()

  const entries = []
  const add = entry => {
    entries.push({
      id: normalizeLineEndings(entry.id),
      domain: normalizeLineEndings(entry.domain),
      title: normalizeLineEndings(entry.title),
      summary: normalizeLineEndings(entry.summary),
      content: normalizeLineEndings(entry.content),
      keywords: [...new Set((entry.keywords || []).map(k => normalizeLineEndings(k).toLowerCase().trim()).filter(Boolean))],
      sourceFile: normalizeLineEndings(entry.sourceFile),
      anchor: normalizeLineEndings(entry.anchor || ''),
      view: normalizeLineEndings(entry.view || ''),
      verified: entry.verified !== false,
      caveat: normalizeLineEndings(entry.caveat || '')
    })
  }

  // 1. Identity, canonical URLs, and site navigation
  add({
    id: 'hq-identity',
    domain: 'hq',
    title: 'OCCULTA1337 // Player HQ & Canonical URLs',
    summary: 'Independent Battlefield 6 player HQ for occulta1337 (Mobile Overwatch // Controlled Aggression), PC gaming workbench, and Legendary Misfits community.',
    content: `Canonical public website: https://roshanravan.omg.lol/occulta1337/ (GitHub Pages fallback: https://roshanravan.github.io/occulta1337/, short PURL: https://roshanravan.url.lol/occulta1337). EA ID: occulta1337. Philosophy: Mobile Overwatch // Controlled Aggression. Platform: PC / USA. Independent fan site, not affiliated with EA or Battlefield. ${publicAddress}`,
    keywords: ['occulta1337', 'website', 'omg.lol', 'github pages', 'url', 'canonical', 'ea id', 'identity', 'mobile overwatch', 'controlled aggression', 'pwa', 'offline'],
    sourceFile: 'docs/public-address.md',
    anchor: '#command-center',
    view: ''
  })

  // 2. OCCULTA Doctrine & Strategies
  const doctrineText = extractBlockById(html, 'section', 'doctrine').slice(0, 1600)
  add({
    id: 'strategy-occulta-doctrine',
    domain: 'tactics',
    title: 'OCCULTA Doctrine — Mobile Overwatch & Controlled Aggression',
    summary: 'Observe, Control, Coordinate, Understand, Leverage, Transition, Adapt — objective-focused Battlefield 6 gameplay philosophy and OODA loop decision framework.',
    content: `OCCULTA Doctrine stands for Observe, Control, Coordinate, Understand, Leverage, Transition, Adapt. Core playstyle: Mobile Overwatch and Controlled Aggression — balancing objective presence, squad spawn preservation, OODA loop reassessment (Observe, Orient, Decide, Act), and controlled timing instead of chasing disconnected kills. ${doctrineText.slice(0, 700)}`,
    keywords: ['occulta doctrine', 'doctrine', 'mobile overwatch', 'controlled aggression', 'ooda', 'ooda loop', 'strategy', 'strategies', 'tactics', 'objective', 'squad', 'academy'],
    sourceFile: 'index.html',
    anchor: '#doctrine',
    view: 'strategies'
  })

  add({
    id: 'strategy-drills',
    domain: 'tactics',
    title: 'Interactive Strategy Board & Gameplay Academy Drills',
    summary: 'Six Battlefield 6 flag and vehicle decision scenarios (Capture on Cairo, Flag Defense on Empire State, Crossfire & Concealment, Counter-Flank, Flanking, Mobile Overwatch) plus OODA and Match Journal drills.',
    content: 'Six interactive Strategy Board scenarios test Push, Hold, and Reset decisions with solo or squad prompts across Assault, Support, Engineer, and Recon on Siege of Cairo and Empire State. Review progress saves locally in the browser and connects directly to Battlefield Fieldcraft cards and the Match Journal.',
    keywords: ['strategy board', 'drills', 'push hold reset', 'academy', 'match journal', 'after action review', 'training', 'siege of cairo', 'empire state'],
    sourceFile: 'assets/strategy.mjs',
    anchor: '#doctrine',
    view: 'strategies'
  })

  // 3. Battlefield Fieldcraft (10 verified cards)
  for (const tip of fieldcraftTips) {
    add({
      id: `fieldcraft-${tip.id}`,
      domain: 'tactics',
      title: `Fieldcraft: ${tip.title}`,
      summary: `${tip.role} · ${tip.topic} (${tip.level}) — ${tip.mechanic}`,
      content: `Mechanic: ${tip.mechanic} Advice: ${tip.advice} Example: ${tip.example} Common mistake: ${tip.mistake} Official reference: ${fieldcraftGuides[tip.source] || 'EA guide'}. Status: ${tip.status}.`,
      keywords: ['fieldcraft', tip.id, tip.role, tip.topic, tip.level, tip.title, tip.source],
      sourceFile: 'assets/fieldcraft-data.mjs',
      anchor: `#tip-${tip.id}`,
      view: 'strategies',
      verified: tip.id !== 'seats',
      caveat: tip.id === 'seats'
        ? 'Published tank/IFV seat counts conflict across sources; capacity remains unverified pending current-build validation (CP03).'
        : 'Based on EA Battlefield 6 guides; patch-specific edge cases may evolve.'
    })
  }

  // 4. Gaming Slang & Tactical Comms (all 173 entries, preserving GTFO)
  for (let i = 0; i < comms.length; i++) {
    const item = comms[i]
    const slug = item.t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || String(i)
    add({
      id: `slang-${i + 1}-${slug.slice(0, 32)}`,
      domain: 'slang',
      title: `Comms & Slang: ${item.t}`,
      summary: `${item.t} — ${item.d}`,
      content: `Term: ${item.t}. Category: ${item.c}. Meaning: ${item.d}`,
      keywords: ['slang', 'comms', 'callout', 'dictionary', item.t, item.c],
      sourceFile: 'assets/comms-data.mjs',
      anchor: '#comms',
      view: 'slang'
    })
  }

  // 5. PC Gaming Tools, Calculators & Optimization Playbook
  add({
    id: 'pc-settings-sensitivity',
    domain: 'pc',
    title: 'PC Settings, Mouse DPI & Sensitivity Transfer (PC & Gear)',
    summary: 'Personal OCCULTA1337 mouse DPI, in-game sensitivity, FOV, and keybindings are awaiting submission (no personal values are assumed). Hardware mouse: Razer Viper V4 Pro on Razer Sphex V3 Large; use Mouse Sensitivity Transfer (cm/360) in #settings and the eDPI calculator in #utilities.',
    content: 'PC Gaming Configuration Workshop (#settings): Personal OCCULTA1337 settings (mouse DPI, in-game sensitivity, FOV, keybindings, graphics preset) are awaiting submission and are never fabricated. Listed input hardware: Razer Viper V4 Pro mouse, Razer Sphex V3 Large mouse mat, ROG Falchion Ace 75 HE keyboard, and ASUS ROG Swift PG32UCDM 4K 240 Hz display. Utilities use your own inputs: Mouse Sensitivity Transfer preserves cm/360 using verified game yaw coefficients, Performance Laboratory (#utilities) computes eDPI, Input & Display Timing Reference (#pc-timing-reference) converts mouse polling and display refresh rates, and PC Configuration Profiles (#pc-profiles) save local setups.',
    keywords: ['dpi', 'mouse dpi', 'edpi', 'sensitivity', 'sens', 'mouse sensitivity', 'cm/360', 'yaw', 'mouse', 'pc gear', 'pc settings', 'settings', 'keybindings', 'fov', 'polling', 'polling rate', 'viper v4 pro', 'sphex v3', 'falchion ace 75 he', 'peripherals', 'personal settings'],
    sourceFile: 'index.html',
    anchor: '#settings',
    view: 'tools',
    caveat: 'Personal OCCULTA1337 mouse DPI, sensitivity, and graphics settings are awaiting submission; utilities use your own measured inputs only.'
  })

  const playbookText = extractBlockById(html, 'article', 'pc-optimization-playbook')
  add({
    id: 'pc-optimization-playbook',
    domain: 'pc',
    title: 'PC Optimization Playbook & Frame Pacing Guide',
    summary: 'Reversible PC optimization experiments covering CPU vs GPU limits, NVIDIA Reflex / G-SYNC, Windows 11 windowed optimizations & 240 Hz display setup, mouse/keyboard/audio, and 3-trial benchmarking.',
    content: playbookText.slice(0, 1500),
    keywords: ['pc optimization', 'playbook', 'fps', 'frame pacing', 'cpu', 'gpu', 'bottleneck', 'nvidia reflex', 'gsync', 'freesync', 'hdr', '240hz', 'presentmon', 'thermals', 'benchmark', 'dpi', 'mouse', 'sensitivity', 'polling', 'keyboard', 'audio', 'pc settings'],
    sourceFile: 'index.html',
    anchor: '#pc-optimization-playbook',
    view: 'tools',
    caveat: 'Reversible baseline experiments only; not guaranteed FPS gains or assumed personal owner settings.'
  })

  add({
    id: 'pc-calculators',
    domain: 'pc',
    title: 'PC Gaming Calculators & Frame-Time Analyzer',
    summary: 'Eight independent arithmetic calculators (Theoretical TTK, STK, DPS, Frame Time, eDPI, K/D, KPM, Magazine Efficiency), sensitivity transfer (cm/360), and 1% low frame-time analyzer.',
    content: 'All calculators use manually entered inputs only. Constant-rate theoretical TTK = (shots - 1) * 60000 / RPM. Frame-time analyzer accepts up to 200,000 positive millisecond frame durations and computes 1% low FPS as 1000 divided by the mean duration of the slowest ceil(N * 0.01) frames (requires at least 100 samples). Sensitivity transfer preserves physical cm/360 using verified game yaw coefficients.',
    keywords: ['calculator', 'calculators', 'ttk', 'stk', 'dps', 'frame time', '1% low', 'dpi', 'mouse dpi', 'edpi', 'mouse', 'sensitivity', 'sens', 'cm/360', 'yaw', 'kd', 'kpm', 'magazine', 'polling', 'polling rate', 'refresh rate'],
    sourceFile: 'assets/math.mjs',
    anchor: '#utilities',
    view: 'tools',
    caveat: 'Manual arithmetic inputs only; no preset weapon statistics are assumed.'
  })

  // 6. Weapon Intelligence Lab & Data Policy (explicit gating)
  const weaponNames = weaponCatalog.records.map(r => `${r.name} (${r.category})`)
  add({
    id: 'weapon-lab-policy',
    domain: 'weapons',
    title: 'Weapon Intelligence Lab — Identity Catalog & Unverified Stats Gate',
    summary: `Identity-only catalog of ${weaponCatalog.records.length} Battlefield 6 weapons. Numerical weapon stats (TTK, damage, recoil, velocity) remain disabled/gated pending independent patch-matched verification and redistribution permission.`,
    content: `Weapon catalog tracks ${weaponCatalog.records.length} weapon identities (0 verified numerical records published). Policy: ${weaponPolicy}. External research references (Sym.gg, Dr. Smiley Henry ADS Spread Simulator, BF6 Weapon Analyzer, BF6 Tracker) are reference-only; redistribution review is pending. Priority research catalog: ELR-40, M277, PW5A3, M4A1, GRT-BC, BROD 3, SOR-300SC. Sample catalog items: ${weaponNames.slice(0, 24).join(', ')}.`,
    keywords: ['weapon', 'weapons', 'weapon lab', 'ttk', 'dps', 'damage', 'recoil', 'spread', 'sym.gg', 'dr smiley henry', 'catalog', 'unverified', 'gated', 'policy', ...weaponCatalog.records.slice(0, 30).map(r => r.name)],
    sourceFile: 'docs/weapon-data-policy.md',
    anchor: '#weapon-intelligence',
    view: 'tools',
    verified: false,
    caveat: 'Numerical weapon statistics are intentionally gated/disabled pending independent patch-matched verification and redistribution rights. Use manual calculators in #utilities.'
  })

  // 6b. ROZE Data-Optimized Weapon Builds (BF6 MP 2.1.3.0 community sim reference)
  const rozeCaveat = 'BF6 MP 2.1.3.0 community simulation reference (ROZE, made for Enders; hotfixes through Dec 8, 2026; upstream raymdl/BF6-Weapon-Analyzer). Omits tracking, sway, cover, reloads, aim assist, and network delay; newer patches or non-sim movement may differ. Sym.gg redistribution remains gated.'
  const spreadSummaryText = rozeDataset.movingSpreadSummary
    .map(r => `${r.rangeM}m: ${r.spread032Pct}% vs ${r.spread022Pct}% (+${r.gainPp} pp, ${r.gunsImproved}/${r.totalGuns} improved)`)
    .join('; ')
  add({
    id: 'roze-moving-spread-methodology',
    domain: 'weapons',
    title: 'ROZE 2.1.3.0 Moving Spread (0.32° vs 0.22°) & FTK Methodology',
    summary: `Across all 45 automatics in BF6 MP 2.1.3.0, lowering moving ADS spread from 0.32° to 0.22° improves strafing hitrate by +2.3 pp at 20m, +4.0 pp at 30m, +5.2 pp at 40–50m, and +5.8 pp at 75m (45/45 guns improved from 20–75m).`,
    content: `Source: ${rozeDataset.provenance.source} (${rozeDataset.provenance.patchBaseline}). Upstream sim: ${rozeDataset.provenance.upstreamSimReference}. Moving spread summary (100,000 eight-round bursts/gun): ${spreadSummaryText}. FTK test conditions: 60 Hz mean frames to kill, 15 shots or 1 magazine, 100k stationary + 100k strafing sims, 100 HP stationary target, 90% chest / 10% head start. Custom strafe split weights kill rates by attempts and mean FTK by successful kills.`,
    keywords: ['roze', 'enders', '2.1.3.0', 'moving spread', '0.32', '0.22', 'ftk', 'frames to kill', 'strafing', 'stationary', 'methodology', 'sim', 'hitrate', 'raymdl'],
    sourceFile: 'data/roze-builds-2.1.3.0.json',
    anchor: '#roze-explorer',
    view: 'tools',
    caveat: rozeCaveat
  })

  const ftkById = new Map(rozeDataset.ftkTables.map(r => [r.id, r]))
  for (const b of rozeDataset.builds) {
    const ftkRow = b.ftkId ? ftkById.get(b.ftkId) : null
    const ftkSnippet = ftkRow
      ? ` FTK @60Hz (still/strafe): 20m ${ftkRow.distances['20'].stillFrames}/${ftkRow.distances['20'].strafeFrames}f (${ftkRow.distances['20'].stillKillDisplay}/${ftkRow.distances['20'].strafeKillDisplay}), 40m ${ftkRow.distances['40'].stillFrames}/${ftkRow.distances['40'].strafeFrames}f (${ftkRow.distances['40'].stillKillDisplay}/${ftkRow.distances['40'].strafeKillDisplay}), 60m ${ftkRow.distances['60'].stillFrames}/${ftkRow.distances['60'].strafeFrames}f (${ftkRow.distances['60'].stillKillDisplay}/${ftkRow.distances['60'].strafeKillDisplay}).`
      : ''
    const altText = (b.altVariants || []).length
      ? ' Alt variants: ' + b.altVariants.map(v => `${v.label}: ${v.attachments ? v.attachments.join(' / ') : v.note}`).join('; ') + '.'
      : ''
    add({
      id: `roze-build-${b.id}`,
      domain: 'weapons',
      title: `ROZE 2.1.3.0 Build: ${b.name} (${b.weaponClass})`,
      summary: `${b.rpm} RPM · ${b.adsMs} ms ADS · ${b.movingSpreadDeg.toFixed(2)}° moving spread — ${b.attachments.join(' / ')}`,
      content: `Build (${b.weaponClass}, BF6 MP 2.1.3.0): ${b.attachments.join(' / ')}.${ftkSnippet}${altText} Notes: ${b.notes}`,
      keywords: ['roze', 'enders', '2.1.3.0', 'build', 'ftk', b.name, b.weaponClass, ...b.attachments],
      sourceFile: 'data/roze-builds-2.1.3.0.json',
      anchor: '#roze-explorer',
      view: 'tools',
      caveat: rozeCaveat
    })
  }

  for (const fc of rozeDataset.featuredComparisons) {
    const rowPreview = fc.rows.map(r => r.join(' | ')).join('; ')
    add({
      id: `roze-compare-${fc.id}`,
      domain: 'weapons',
      title: `ROZE 2.1.3.0 Comparison: ${fc.title}`,
      summary: `${fc.caption || fc.title} — ${fc.headers.join(' / ')}`,
      content: `Comparison (${fc.weaponClass}, BF6 MP 2.1.3.0): ${fc.caption} Rows: ${rowPreview}`,
      keywords: ['roze', 'enders', '2.1.3.0', 'compare', 'comparison', 'ftk', fc.title, fc.weaponClass],
      sourceFile: 'data/roze-builds-2.1.3.0.json',
      anchor: '#roze-explorer',
      view: 'tools',
      caveat: rozeCaveat
    })
  }

  // 7. Hardware & Battlestation Gear (24 audited items)
  const gearSummaryLines = gearAudit.items.map(it => {
    const isPhoto = String(it.asset).endsWith('.webp')
    return `${it.model} (${isPhoto ? 'public-domain photo' : 'labeled illustration'})`
  })
  add({
    id: 'hardware-battlestation',
    domain: 'pc',
    title: 'OCCULTA1337 Battlestation & 24-Item Gear Gallery',
    summary: `PowerSpec G913 (AMD Ryzen 9 9900X3D, PNY GeForce RTX 5080 PCI 196E:1433, MSI MAG X870E TOMAHAWK WIFI MS-7E59, 64 GB DDR5, SK hynix Platinum P41 2 TB SHPP41-2000GM, Crucial P3 4 TB CT4000P3SSD8), ASUS ROG Swift PG32UCDM 4K 240 Hz OLED, Razer Viper V4 Pro, Beyerdynamic MMX 330 PRO, Razer Kraken V4, TYPE S AD1 Plus (${gearAudit.items.length} audited entries).`,
    content: `Audited equipment gallery (${gearAudit.items.length} items, checked ${gearAudit.checked}): ${gearSummaryLines.join('; ')}. Local non-PII hardware inspection confirmed SK hynix Platinum P41 2 TB (SHPP41-2000GM), Crucial P3 4 TB (CT4000P3SSD8), AMD Ryzen 9 9900X3D, MSI MS-7E59, and PNY RTX 5080 PCI 196E:1433. Media policy: 1 public-domain controller photo (Xbox One) and labeled local SVG illustrations for remaining items because manufacturer product photos lack verified redistribution permission (CP09/S84). Never substitute generic stock photos claiming they depict the owner's exact hardware.`,
    keywords: ['hardware', 'gear', 'pc gear', 'rig', 'battlestation', 'peripherals', 'mouse', 'keyboard', 'monitor', 'headset', 'dpi', 'razer', 'rog', 'powerspec g913', '9900x3d', 'rtx 5080', 'pg32ucdm', 'x870e', 'sk hynix', 'platinum p41', 'shpp41-2000gm', 'ct4000p3ssd8', 'viper v4 pro', 'falchion ace 75 he', 'mmx 330 pro', 'kraken v4', 'ad1 plus', 'stream deck pedal', 'xbox', 'photos', 'illustrations'],
    sourceFile: 'docs/development/GEAR_AUDIT.json',
    anchor: '#gallery',
    view: 'profile',
    caveat: 'Only the Xbox One controller uses a public-domain photo; remaining hardware cards intentionally use labeled local illustrations until rights-cleared or owner-taken photos exist.'
  })

  // 8. Battlefield 6 Map Encyclopedia (all 20 documented maps)
  for (const m of mapCatalog.maps) {
    const slug = m.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const vehicles = Array.isArray(m.vehicles) && m.vehicles.length ? m.vehicles.join(', ') : 'Vehicle coverage unspecified'
    const seasonText = m.season != null ? `Season ${m.season}` : 'Launch / season unspecified'
    const revText = m.revision ? ` Update (${m.revision.date}): ${m.revision.description}` : ''
    add({
      id: `map-${slug}`,
      domain: 'maps',
      title: `Map: ${m.name}`,
      summary: `${m.terrain} · ${seasonText} · ${m.gameplay || 'Mixed'} — ${m.description}`,
      content: `${m.name} (${m.terrain}, ${seasonText}). Environment: ${m.environment || m.description}. Gameplay range: ${m.gameplay || 'Unspecified'}. Vehicles: ${vehicles}. Play notes: ${m.playNotes || ''} Practice focus: ${m.practice?.focus || ''}${revText} Source: ${m.source}`,
      keywords: ['map', 'maps', m.name, m.terrain, seasonText, ...(m.vehicles || [])],
      sourceFile: 'data/map-catalog.json',
      anchor: '#map-intelligence',
      view: 'maps',
      caveat: m.overhead ? '' : 'Overhead tactical layouts and full mode/zone coverage remain partially open under CP06.'
    })
  }

  // 9. Historical Personal Loadouts (strictly public screened archive)
  for (const slot of personalLoadouts.slots || []) {
    add({
      id: `loadout-slot-${slot.role.toLowerCase()}-${slot.slot}`,
      domain: 'loadouts',
      title: `Historical Loadout: ${slot.role} Slot ${slot.slot} (${slot.primary})`,
      summary: `${slot.role} · ${slot.path} — Primary: ${slot.primary} | Sidearm: ${slot.sidearm} | Gadgets: ${(slot.gadgets || []).join(', ')} (captured ${personalLoadouts.date})`,
      content: `Captured ${personalLoadouts.date} (historical screenshot archive, not guaranteed current live gear). Class: ${slot.role}, Slot ${slot.slot}, Training path: ${slot.path}. Primary: ${slot.primary}. Sidearm: ${slot.sidearm}. Gadgets: ${(slot.gadgets || []).join(', ')}. Throwable: ${slot.throwable}. Melee: ${slot.melee}.`,
      keywords: ['loadout', 'loadouts', slot.role, `slot ${slot.slot}`, slot.path, slot.primary, slot.sidearm, ...(slot.gadgets || []), slot.melee],
      sourceFile: 'data/personal-loadouts.json',
      anchor: '#loadouts',
      view: 'profile',
      caveat: `Historical capture from ${personalLoadouts.date}; missing class slots (Engineer 3, Recon 2, Support 2 & 3) and unreadable attachment labels remain unknown.`
    })
  }

  const weaponScreenSummary = (personalLoadouts.weapons || []).map(w => {
    const lvl = w.level != null ? `Lv ${w.level}` : 'Lv unknown'
    const tent = w.tentative ? ' (tentative)' : ''
    return `${w.weapon}${w.variant ? ' / ' + w.variant : ''} [${lvl}${tent}]`
  })
  add({
    id: 'loadout-archive-overview',
    domain: 'loadouts',
    title: 'Personal Battlefield 6 Loadout Archive (41 Screened Captures)',
    summary: `8 class loadout slots and 33 weapon customization screens captured ${personalLoadouts.date}, plus 2 earlier historical reports (ELR-40 Single Magazine, PW5A3) and a local-only Private Screenshot Archive importer.`,
    content: `Public screened archive (${personalLoadouts.date}): 8 class slots (3 Assault, 2 Engineer, 2 Recon, 1 Support) and 33 weapon customization screens (${weaponScreenSummary.join(', ')}). Earlier historical reports: ${legacyLoadouts.classes.flatMap(c => c.configs.map(x => `${c.class}: ${x.name} (${x.primary})`)).join('; ')}. Privacy boundary: raw private archives and local browser imports stay strictly client-side and never enter global search or Git.`,
    keywords: ['loadout', 'loadouts', 'personal loadouts', 'captures', 'archive', 'svk-8.6', 'elr-40', 'vcr-2', 'm4a1', 'drs-iar', 'mini scout', 'tr-7', 'm44', 'pw5a3', 'pp-19', 'usg-90', 'l115', 'private archive'],
    sourceFile: 'data/personal-loadouts.json',
    anchor: '#loadouts',
    view: 'profile',
    caveat: 'Two blurred weapon identities remain tentative, Engineer 3 / Recon 2 / Support 2-3 slots are not yet captured, and historical screenshots do not establish Weapon Lab presets.'
  })

  // 10. Legendary Misfits Community HQ
  const faqText = extractBlockById(html, 'article', 'misfits-faq')
  const historyText = extractBlockById(html, 'article', 'misfits-history') || extractBlockById(html, 'article', 'misfits-hall')
  add({
    id: 'community-misfits-hq',
    domain: 'community',
    title: 'Legendary Misfits Community HQ — Founding Story, Rules & Discord',
    summary: 'Squad community founded after an early Season 1 Operation Firestorm comeback involving occulta1337, oilman36, and SuperSeal977. Fair-play policy, no K/D requirement, and Discord invite.',
    content: `Legendary Misfits Discord invite: https://discord.gg/xRrCZU8Hd (short PURL: https://roshanravan.url.lol/misfits-discord). ${historyText.slice(0, 500)} FAQ: ${faqText.slice(0, 700)} Privacy & consent: member profiles, biographies, and photos require explicit permission; contribution forms generate local private drafts only and never auto-submit.`,
    keywords: ['legendary misfits', 'misfits', 'discord', 'community', 'join', 'rules', 'faq', 'oilman36', 'superseal977', 'operation firestorm', 'fair play', 'recruit'],
    sourceFile: 'index.html',
    anchor: '#community',
    view: 'profile',
    caveat: 'Discord invite availability is not auto-probed from the browser; member media awaits explicit consent (CP10).'
  })

  // 11. Roadmap Status, Player API Blockers & CP13 AI/Discord Extension
  const completedCount = tracker.sessions.filter(s => s.status === 'completed').length
  const activeCount = tracker.sessions.filter(s => s.status === 'in_progress').length
  const pendingCount = tracker.sessions.filter(s => s.status === 'pending').length
  add({
    id: 'roadmap-and-blockers',
    domain: 'hq',
    title: 'OCCULTA1337 Roadmap Status, Player API Gate & CP13 AI/Discord Plan',
    summary: `Baseline roadmap tracks ${tracker.approvedItems} requirements across ${tracker.totalSessions} sessions and 12 checkpoints (${completedCount} complete, ${activeCount} active, ${pendingCount} pending), plus CP13 AI & Discord extension.`,
    content: `Current website version: ${siteVersion}. Baseline progress: ${completedCount}/${tracker.totalSessions} sessions complete. Open external blockers: CP11 GameTools /bf6/gameevents/ returns live Season 5 windows (integrated opt-in), while /bf6/stats/?name=occulta1337 returns HTTP 404 (Player not found; manual EA snapshots and direct EA/Tracker.gg links remain active); CP07 Weapon Lab manual comparison & attachment workbench is live while external numerical presets remain gated (Skhmt & bdeland stale from Oct/Nov 2025; raymdl has no license; Sym.gg reference-only); CP09/S84 resolved 2 TB SSD to SK hynix Platinum P41 2 TB (SHPP41-2000GM) while 23 hardware items remain labeled illustrations pending owner photos or rights; CP08 missing slots (Engineer 3, Recon 2, Support 2-3); CP03 18 unverified community candidates kept unpublished; CP13 grounded OCCULTA AI Concierge is live offline-first with Discord Bridge disabled by default.`,
    keywords: ['roadmap', 'status', 'checkpoints', 'blockers', 'v6', 'cp11', 'player api', 'api', '404', 'tracker.gg', 'cp13', 'ai', 'discord bridge', 'version'],
    sourceFile: 'docs/development/DEVELOPMENT_STATUS.md',
    anchor: '#social',
    view: 'profile',
    caveat: 'Live BF6 Player API stats remain blocked (HTTP 404); no live player stats are fabricated.'
  })

  return {
    schemaVersion: 1,
    generatedFromVersion: siteVersion,
    canonicalUrl: 'https://roshanravan.omg.lol/occulta1337/',
    fallbackUrl: 'https://roshanravan.github.io/occulta1337/',
    entryCount: entries.length,
    policies: {
      weaponNumericalStats: 'gated_unverified',
      symGgUsage: 'reference_only_no_redistribution',
      playerStatsApi: 'blocked_http_404',
      hardwareMedia: 'labeled_illustrations_except_public_domain_xbox',
      privateLoadouts: 'client_local_only_never_indexed'
    },
    entries
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const index = buildKnowledgeIndex()
  const outPath = path.join(ROOT, 'data', 'occulta-knowledge-index.json')
  writeFileSync(outPath, JSON.stringify(index, null, 2) + '\n', 'utf8')
  console.log(`Built ${outPath} (${index.entryCount} entries, site v${index.generatedFromVersion})`)
}

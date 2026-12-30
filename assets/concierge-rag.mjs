/**
 * Pure offline retrieval, ranking, and grounded refusal engine for OCCULTA1337 AI Concierge.
 * Zero DOM dependencies so it runs identically in browser and Node tests.
 */

export const CONCIERGE_MODES = [
  { id: 'all', label: 'All HQ', description: 'Search doctrine, Fieldcraft, PC tools, slang, maps, loadouts, and Misfits HQ.' },
  { id: 'tactics', label: 'Tactics', description: 'OCCULTA Doctrine, Mobile Overwatch, Strategy Board drills, and Fieldcraft.' },
  { id: 'pc', label: 'PC & Gear', description: 'PC optimization playbook, calculators, frame analysis, and battlestation gear.' },
  { id: 'slang', label: 'Slang', description: '173 Battlefield callouts, radio comms, and Legendary Misfits expressions.' },
  { id: 'loadouts', label: 'Loadouts', description: '41 screened historical Battlefield 6 captures and class slot records.' },
  { id: 'maps', label: 'Maps', description: 'Documented Battlefield 6 maps, terrains, seasons, vehicles, and play notes.' },
  { id: 'community', label: 'Misfits', description: 'Legendary Misfits founding story, rules, FAQ, and Discord bridge status.' }
]

export const STARTER_CHIPS = {
  all: [
    'What is OCCULTA Doctrine?',
    'What does GTFO mean?',
    'What are ELR-40 exact TTK and damage stats?',
    'Compare M4A1 vs AK-205 in ROZE 2.1.3.0 builds'
  ],
  tactics: [
    'Explain Mobile Overwatch & Controlled Aggression',
    'How should Support decide between drag revive and defib?',
    'How many seats does an IFV or tank have?',
    'What Strategy Board drills are available?'
  ],
  pc: [
    'Compare M4A1 vs AK-205 in ROZE 2.1.3.0 builds',
    'How do I test CPU vs GPU bottlenecks?',
    'How does the 1% low frame analyzer calculate results?',
    'Why do most gear cards use illustrations instead of photos?'
  ],
  slang: [
    'What does GTFO mean?',
    'What does Break, break! mean on radio?',
    'What is PTFO in Battlefield?',
    'Explain OODA loop callouts'
  ],
  loadouts: [
    'Show my Assault class loadout slots',
    'Which weapons are in the 41-capture archive?',
    'Why are Engineer 3 and Support 2 loadouts missing?',
    'Can I import private loadout screenshots safely?'
  ],
  maps: [
    'Tell me about Operation Firestorm',
    'Which maps are in Season 5?',
    'What vehicles appear on Area 51?',
    'Are overhead map layouts complete yet?'
  ],
  community: [
    'How do I join Legendary Misfits Discord?',
    'What is the Legendary Misfits founding story?',
    'What is the live BF6 Player API status?',
    'Is the Discord AI Bridge enabled?'
  ]
}

const STOPWORDS = new Set([
  'is', 'in', 'of', 'to', 'on', 'at', 'by', 'it', 'as', 'be', 'do', 'an', 'or', 'my', 'me', 'we', 'so', 'if', 'up', 'no',
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'what', 'when', 'where', 'which', 'who', 'how',
  'are', 'was', 'were', 'been', 'have', 'has', 'had', 'does', 'did', 'can', 'could', 'should', 'would',
  'about', 'into', 'your', 'you', 'our', 'their', 'they', 'them', 'there', 'here', 'tell', 'show', 'give',
  'get', 'use', 'using', 'onto', 'than', 'then', 'also', 'just', 'like', 'some', 'any', 'all'
])

const BRAND_TOKENS = new Set(['occulta', 'occulta1337'])
const PC_GEAR_INTENT_RE = /\b(dpi|edpi|sens|sensitivity|cm\/360|yaw|mouse|keyboard|monitor|headset|polling|peripherals?|pc\s+gear|pc\s+settings?|battlestation|rig|hardware)\b/i

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function hasWordMatch(text, tok) {
  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(tok)}([^a-z0-9]|$)`, 'i').test(text)
}

export function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9.%/-]+/g, ' ')
    .split(/\s+/)
    .map(t => t.replace(/^[./-]+|[./-]+$/g, ''))
    .filter(t => t.length >= 2 && !STOPWORDS.has(t))
}

/**
 * Explicitly classifies queries that touch gated, unverified, blocked, or private domains.
 * Prevents fabricated weapon TTK/damage numbers, fake live player stats, or private leaks.
 */
export function detectGatedTopic(query) {
  const q = String(query || '').toLowerCase()

  // Allow grounded ROZE 2.1.3.0 community simulation/build queries to retrieve cited ROZE entries with caveats
  const isRozeSimQuery = /\b(roze|enders|2\.1\.3\.0|ftk|frames\s+to\s+kill|moving\s+spread|0\.32|0\.22|20\s+fast|30\s+vs\s+45|roze\s+build)\b/.test(q) &&
    !/\b(sym\.gg\s+(data|export|dump|values)|elr-?40\s+exact)\b/.test(q)

  const asksNumericalWeaponStat = !isRozeSimQuery && (
    /\b(exact|actual|verified|current|patch|in-game|real)\b/.test(q) ||
    /\b(elr-?40|m277|pw5a3|m4a1|grt-?bc|brod\s*3|sor-?300sc|svk-?8\.6|vcr-?2|drs-?iar|ak-?205|pp-?19|l115|m44|usg-?90)\b/.test(q)
  ) && /\b(ttk|dps|stk|rpm|damage|recoil|spread|velocity|bullet speed|drop-?off|falloff|stats?)\b/.test(q)

  if (asksNumericalWeaponStat || /\b(sym\.gg\s+(data|export|dump|values)|weapon\s+stats?\s+table)\b/.test(q)) {
    return {
      gated: true,
      code: 'weapon_stats_unverified',
      title: 'Unverified / Gated — Weapon Numerical Statistics',
      message: 'Verified numerical weapon statistics (TTK, DPS, damage per shot, recoil, spread, velocity) are intentionally gated and disabled in OCCULTA1337 pending independent patch-matched verification and redistribution permission. Sym.gg and Dr. Smiley Henry are registered research references only. Use the manual calculators in Performance Laboratory (#utilities) with your own measured values.',
      preferredIds: ['weapon-lab-policy', 'pc-calculators']
    }
  }

  if (/\b(live|current|real-?time)\b.*\b(k\/d|kd|kpm|stats?|rank|scoreboard|elo|api)\b|\b(player\s+stats?\s+api|cp11|fetch\s+my\s+ea\s+stats?)\b/.test(q)) {
    return {
      gated: true,
      code: 'player_api_blocked',
      title: 'Gated / Blocked — Live Battlefield 6 Player Stats API (CP11)',
      message: 'Live Battlefield 6 Player API integration (CP11) is currently blocked because the independent API probe returned HTTP 404 and no verified public provider terms are cleared. OCCULTA1337 never fabricates live player statistics—use the direct EA Player Profile and Tracker.gg links under Social (#social).',
      preferredIds: ['roadmap-and-blockers', 'hq-identity']
    }
  }

  if (/\b(seat\s+count|how\s+many\s+seats|passenger\s+capacity|tank\s+seats?|ifv\s+seats?)\b/.test(q)) {
    return {
      gated: true,
      code: 'fieldcraft_seat_conflict',
      title: 'Unverified Conflict — Tank & IFV Seat Capacity (CP03)',
      message: 'Published Battlefield 6 tank and IFV seat counts conflict across sources, so OCCULTA1337 intentionally does not assert a fixed seat number. Check selectable seats directly on the in-game deployment screen and verify which HUD cues your seat displays.',
      preferredIds: ['fieldcraft-seats']
    }
  }

  if (/\b(private\s+zip|loadout\.zip|private_loadout_extraction|raw\s+screenshots?|member\s+real\s+name|private\s+discord\s+chat|api\s+key|bot\s+token)\b/.test(q)) {
    return {
      gated: true,
      code: 'privacy_boundary',
      title: 'Privacy Boundary — Private & Restricted Material Excluded',
      message: 'Raw private loadout archives, personal metadata, unauthorized member profiles/photos, private Discord logs, and API/bot credentials are strictly excluded from Git, public search, and this AI knowledge index. Local private imports stay temporary in your browser session only.',
      preferredIds: ['loadout-archive-overview', 'community-misfits-hq']
    }
  }

  if (/\b(hardware\s+photo|product\s+photo|why.*illustrations?|stock\s+photo|gear\s+photo)\b/.test(q)) {
    return {
      gated: true,
      code: 'hardware_photo_rights',
      title: 'Media Rights Gate — Hardware Photography (CP09/S84)',
      message: 'Only the Xbox One controller currently uses a public-domain photograph. The remaining hardware cards intentionally use labeled local SVG illustrations because manufacturer product photos lack verified redistribution permission, and generic stock photos are never substituted.',
      preferredIds: ['hardware-battlestation']
    }
  }

  return { gated: false, code: null, title: '', message: '', preferredIds: [] }
}

export function searchKnowledge(query, index, { mode = 'all', limit = 4 } = {}) {
  const entries = Array.isArray(index?.entries) ? index.entries : []
  const raw = String(query || '').trim().toLowerCase()
  if (!raw || !entries.length) return []

  const tokens = tokenize(raw)
  const hasSpecificTokens = tokens.some(t => !BRAND_TOKENS.has(t))
  const isPcGearIntent = PC_GEAR_INTENT_RE.test(raw)
  const scored = []

  for (const entry of entries) {
    const titleLower = entry.title.toLowerCase()
    const summaryLower = entry.summary.toLowerCase()
    const contentLower = entry.content.toLowerCase()
    const keywords = entry.keywords || []
    const kwText = keywords.join(' ')

    let score = 0
    if (titleLower.includes(raw)) score += 30
    if (kwText.includes(raw)) score += 24
    if (summaryLower.includes(raw)) score += 12

    // Exact slang term match gets a strong boost (e.g. "GTFO", "PTFO", "Break, break!")
    if (entry.domain === 'slang') {
      const term = titleLower.replace(/^comms & slang:\s*/i, '')
      if (term === raw || raw.includes(term) && term.length >= 3) score += 45
    }

    let specificHits = 0
    for (const tok of tokens) {
      const weight = hasSpecificTokens && BRAND_TOKENS.has(tok) ? 0.25 : 1
      let tokScore = 0
      if (hasWordMatch(titleLower, tok)) tokScore += 12
      else if (tok.length >= 3 && titleLower.includes(tok)) tokScore += 5

      if (keywords.some(k => k === tok)) tokScore += 16
      else if (hasWordMatch(kwText, tok)) tokScore += 10
      else if (tok.length >= 3 && kwText.includes(tok)) tokScore += 5

      if (hasWordMatch(summaryLower, tok)) tokScore += 6
      else if (tok.length >= 3 && summaryLower.includes(tok)) tokScore += 2

      if (hasWordMatch(contentLower, tok)) tokScore += 3
      else if (tok.length >= 3 && contentLower.includes(tok)) tokScore += 1

      if (tokScore > 0) {
        score += tokScore * weight
        if (!BRAND_TOKENS.has(tok)) specificHits++
      }
    }

    if (score <= 0) continue
    if (isPcGearIntent && entry.domain === 'pc' && specificHits > 0) score += 12
    if (mode && mode !== 'all' && entry.domain === mode) score += 8
    scored.push({ entry, score })
  }

  scored.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id))
  return scored.slice(0, limit).map(x => x.entry)
}

export function formatEntryHref(entry) {
  const view = entry.view ? `?view=${encodeURIComponent(entry.view)}` : ''
  const anchor = entry.anchor || ''
  return `./${view}${anchor}`
}

export function composeLocalAnswer(query, index, { mode = 'all', limit = 3 } = {}) {
  const trimmed = String(query || '').trim()
  if (!trimmed) {
    return {
      provider: 'local-rag',
      gated: false,
      gateCode: null,
      answer: 'Ask about OCCULTA Doctrine, Battlefield Fieldcraft, PC calculators, 173 slang/comms terms, documented maps, screened historical loadouts, or Legendary Misfits HQ.',
      citations: [],
      followUps: STARTER_CHIPS[mode] || STARTER_CHIPS.all
    }
  }

  const gate = detectGatedTopic(trimmed)
  let matches = searchKnowledge(trimmed, index, { mode, limit: Math.max(limit, 4) })

  if (gate.gated && gate.preferredIds.length && Array.isArray(index?.entries)) {
    const preferred = gate.preferredIds
      .map(id => index.entries.find(e => e.id === id))
      .filter(Boolean)
    const seen = new Set(preferred.map(e => e.id))
    matches = [...preferred, ...matches.filter(e => !seen.has(e.id))].slice(0, limit)
  } else {
    matches = matches.slice(0, limit)
  }

  const citations = matches.map(e => ({
    id: e.id,
    title: e.title,
    domain: e.domain,
    sourceFile: e.sourceFile,
    href: formatEntryHref(e),
    verified: e.verified,
    caveat: e.caveat || ''
  }))

  if (gate.gated) {
    const extra = matches[0] ? `\n\nRelated verified repo note (${matches[0].title}): ${matches[0].summary}` : ''
    return {
      provider: 'local-rag',
      gated: true,
      gateCode: gate.code,
      gateTitle: gate.title,
      answer: `${gate.message}${extra}`,
      citations,
      followUps: STARTER_CHIPS[mode] || STARTER_CHIPS.all
    }
  }

  if (!matches.length) {
    return {
      provider: 'local-rag',
      gated: true,
      gateCode: 'not_in_verified_index',
      gateTitle: 'Not Found in Verified Repository Knowledge',
      answer: `I couldn't find verified information for "${trimmed}" in the OCCULTA1337 public repository index. To avoid guessing or fabricating unverified data, try searching a documented map, slang term, Fieldcraft card, PC tool, or historical loadout.`,
      citations: [],
      followUps: STARTER_CHIPS[mode] || STARTER_CHIPS.all
    }
  }

  const primary = matches[0]
  const lines = [`${primary.title}: ${primary.summary}`]
  if (primary.content && primary.content.length > primary.summary.length + 20) {
    const detail = primary.content.slice(0, 420).trim()
    lines.push(detail + (primary.content.length > 420 ? '…' : ''))
  }
  if (matches.length > 1) {
    lines.push('Also relevant: ' + matches.slice(1).map(m => `${m.title} (${m.sourceFile})`).join(' · '))
  }
  if (primary.caveat) {
    lines.push(`Caveat: ${primary.caveat}`)
  }

  return {
    provider: 'local-rag',
    gated: false,
    gateCode: null,
    gateTitle: '',
    answer: lines.join('\n\n'),
    citations,
    followUps: STARTER_CHIPS[mode] || STARTER_CHIPS.all
  }
}

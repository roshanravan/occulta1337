import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildKnowledgeIndex, normalizeLineEndings } from '../tools/build_knowledge_index.mjs'
import { composeLocalAnswer, detectGatedTopic, searchKnowledge } from '../assets/concierge-rag.mjs'
import {
  DEFAULT_CONCIERGE_CONFIG,
  RateLimiter,
  buildDiscordRelayDraft,
  formatDiscordDraftText,
  queryConcierge,
  readConciergeConfig
} from '../assets/concierge-adapter.mjs'
import {
  handleWorkerRequest,
  parseAllowlist,
  validateOutboundRelay,
  verifyDiscordSignature
} from '../tools/discord-bridge/worker.mjs'

const diskIndex = JSON.parse(readFileSync('data/occulta-knowledge-index.json', 'utf8'))

test('knowledge index matches deterministic generator and respects privacy/policy boundaries', () => {
  const rawDisk = readFileSync('data/occulta-knowledge-index.json', 'utf8')
  const fresh = buildKnowledgeIndex()
  const freshRepeat = buildKnowledgeIndex()
  assert.deepEqual(diskIndex, fresh)
  assert.equal(JSON.stringify(fresh), JSON.stringify(freshRepeat))
  assert.equal(normalizeLineEndings('a\r\nb\rc\n'), 'a\nb\nc\n')
  assert.equal(rawDisk.includes('\\r'), false, 'generated JSON must not contain escaped CR characters')
  assert.equal(rawDisk.includes('\r'), false, 'generated JSON file must use LF line endings')
  assert.equal(diskIndex.schemaVersion, 1)
  assert.equal(diskIndex.canonicalUrl, 'https://roshanravan.omg.lol/occulta1337/')
  assert.ok(diskIndex.entryCount >= 200, 'expected >= 200 grounded entries (173 slang + 20 maps + 10 fieldcraft + core)')
  const rawJson = JSON.stringify(diskIndex)
  assert.doesNotMatch(rawJson, /OCCULTA1337_Private_Loadout_Extraction|loadout\.zip|discord_bot_token/i)
  for (const entry of diskIndex.entries) {
    assert.ok(entry.id && entry.domain && entry.title && entry.summary && entry.sourceFile, entry.id)
    assert.equal(entry.content.includes('\r'), false, `CR leaked into ${entry.id}`)
  }
})

test('knowledge retrieval preserves GTFO objective callout and OCCULTA Doctrine citations', () => {
  const gtfo = composeLocalAnswer('What does GTFO mean?', diskIndex, { mode: 'slang' })
  assert.equal(gtfo.gated, false)
  assert.match(gtfo.answer, /Go to (the )?fucking objective/i)
  assert.ok(gtfo.citations.some(c => c.sourceFile === 'assets/comms-data.mjs'))

  const doctrine = composeLocalAnswer('What is OCCULTA Doctrine?', diskIndex, { mode: 'tactics' })
  assert.equal(doctrine.gated, false)
  assert.match(doctrine.answer, /Observe.*Control.*Coordinate/i)
  assert.ok(doctrine.citations.length >= 1)
})

test('mouse DPI, sensitivity, and PC gear queries rank PC & Gear entries above Roadmap Status', () => {
  const queries = [
    'what is occulta dpi',
    'occulta mouse sensitivity and cm/360',
    'what mouse and pc gear does occulta use?',
    'how do I calculate eDPI from mouse DPI?'
  ]
  for (const query of queries) {
    for (const mode of ['all', 'pc']) {
      const ranked = searchKnowledge(query, diskIndex, { mode, limit: 5 })
      assert.ok(ranked.length >= 1, `expected matches for "${query}" (${mode})`)
      assert.equal(ranked[0].domain, 'pc', `expected PC & Gear entry #1 for "${query}" (${mode}), got ${ranked[0].id}`)
      assert.notEqual(ranked[0].id, 'roadmap-and-blockers', `roadmap must not outrank PC & Gear for "${query}" (${mode})`)
      const roadmapPos = ranked.findIndex(e => e.id === 'roadmap-and-blockers')
      if (roadmapPos !== -1) {
        assert.ok(roadmapPos > 0, `roadmap should never be #1 for "${query}" (${mode})`)
      }
    }
  }

  const dpiAnswer = composeLocalAnswer('what is occulta dpi', diskIndex, { mode: 'all' })
  assert.equal(dpiAnswer.gated, false)
  assert.equal(dpiAnswer.citations[0].id, 'pc-settings-sensitivity')
  assert.match(dpiAnswer.answer, /awaiting submission/i)
  assert.match(dpiAnswer.answer, /Razer Viper V4 Pro/i)
})

test('explicit unverified/gated refusals fire for weapon stats, live Player API, seat conflict, private archives, and hardware photos', () => {
  const cases = [
    ['What are ELR-40 exact TTK and damage stats?', 'weapon_stats_unverified'],
    ['Fetch my live K/D stats from the Battlefield 6 player stats API', 'player_api_blocked'],
    ['How many seats does an IFV have in Battlefield 6?', 'fieldcraft_seat_conflict'],
    ['Show me the raw screenshots from loadout.zip', 'privacy_boundary'],
    ['Why do hardware cards use illustrations instead of product photos?', 'hardware_photo_rights']
  ]
  for (const [query, expectedCode] of cases) {
    const gate = detectGatedTopic(query)
    assert.equal(gate.gated, true, query)
    assert.equal(gate.code, expectedCode, query)
    const answer = composeLocalAnswer(query, diskIndex)
    assert.equal(answer.gated, true, query)
    assert.ok(answer.citations.length >= 1, query)
  }
})

test('concierge adapter defaults to offline local RAG, enforces rate limits, and falls back on worker errors', async () => {
  const cfg = readConciergeConfig({})
  assert.equal(cfg.endpoint, '')
  assert.equal(cfg.discordBridgeEnabled, false)

  const offlineRes = await queryConcierge({
    query: 'Tell me about Operation Firestorm',
    mode: 'maps',
    index: diskIndex,
    config: DEFAULT_CONCIERGE_CONFIG
  })
  assert.equal(offlineRes.transport, 'offline-local')
  assert.match(offlineRes.answer, /Operation Firestorm/i)

  const limiter = new RateLimiter(1, () => 1000)
  let calls = 0
  const failingFetch = async () => { calls++; throw new Error('network down') }
  const hostedCfg = { ...DEFAULT_CONCIERGE_CONFIG, endpoint: 'https://example.workers.dev/api/chat' }

  const first = await queryConcierge({
    query: 'What is OCCULTA Doctrine?',
    index: diskIndex,
    config: hostedCfg,
    rateLimiter: limiter,
    fetchImpl: failingFetch,
    isOnline: () => true
  })
  assert.equal(calls, 1)
  assert.equal(first.transport, 'hosted-error-fallback')
  assert.match(first.answer, /OCCULTA Doctrine/i)

  const second = await queryConcierge({
    query: 'What is OCCULTA Doctrine?',
    index: diskIndex,
    config: hostedCfg,
    rateLimiter: limiter,
    fetchImpl: failingFetch,
    isOnline: () => true
  })
  assert.equal(calls, 1)
  assert.equal(second.transport, 'rate-limited-fallback')
})

test('Discord relay draft formatter stays local-only and builds valid v1 payloads', () => {
  const matches = searchKnowledge('Operation Firestorm', diskIndex, { mode: 'maps', limit: 1 })
  const draft = buildDiscordRelayDraft({
    kind: 'qa',
    title: 'Operation Firestorm intel',
    summary: matches[0].summary,
    citations: [{ title: matches[0].title, sourceFile: matches[0].sourceFile, href: './?view=maps#map-intelligence' }]
  })
  assert.equal(draft.schemaVersion, 'occulta.discord.relay.v1')
  assert.equal(draft.bridgeEnabled, false)
  const text = formatDiscordDraftText(draft)
  assert.match(text, /Operation Firestorm/)
  assert.match(text, /https:\/\/roshanravan\.omg\.lol\/occulta1337\//)
})

test('Discord bridge Worker stub is disabled by default, rejects invalid signatures, and enforces channel allowlists', async () => {
  const schema = JSON.parse(readFileSync('tools/discord-bridge/schema.json', 'utf8'))
  assert.equal(schema.$defs.outboundRelay.properties.schemaVersion.const, 'occulta.discord.relay.v1')

  const health = await handleWorkerRequest(new Request('https://worker.test/api/health'), {}, diskIndex)
  assert.equal(health.status, 200)
  const healthJson = await health.json()
  assert.equal(healthJson.bridgeEnabled, false)

  const disabled = await handleWorkerRequest(
    new Request('https://worker.test/api/discord/interactions', { method: 'POST', body: '{}' }),
    {},
    diskIndex
  )
  assert.equal(disabled.status, 503)

  const badSig = await handleWorkerRequest(
    new Request('https://worker.test/api/discord/interactions', { method: 'POST', body: '{"type":1}' }),
    { DISCORD_BRIDGE_ENABLED: 'true', DISCORD_PUBLIC_KEY: '00'.repeat(32) },
    diskIndex
  )
  assert.equal(badSig.status, 401)
  assert.equal(await verifyDiscordSignature({ signatureHex: 'zz', timestamp: '1', rawBody: '{}', publicKeyHex: '00'.repeat(32) }), false)

  const allowlist = parseAllowlist('123456789012345678, bad-id, 987654321098765432')
  assert.equal(allowlist.size, 2)
  const denied = validateOutboundRelay({
    schemaVersion: 'occulta.discord.relay.v1',
    kind: 'callout',
    channelAlias: 'general',
    channelId: '111111111111111111',
    title: 'Test',
    summary: 'Test summary'
  }, allowlist)
  assert.equal(denied.ok, false)
  assert.equal(denied.status, 403)

  const allowed = validateOutboundRelay({
    schemaVersion: 'occulta.discord.relay.v1',
    kind: 'callout',
    channelAlias: 'squad-intel',
    channelId: '123456789012345678',
    title: 'Test',
    summary: 'Test summary'
  }, allowlist)
  assert.equal(allowed.ok, true)
})

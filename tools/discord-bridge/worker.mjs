/**
 * Minimal Cloudflare Worker stub for OCCULTA1337 AI & Discord Bridge.
 * - Disabled by default (env.DISCORD_BRIDGE_ENABLED !== 'true').
 * - Zero hardcoded tokens, API keys, or webhook URLs.
 * - Enforces CORS origin lock, channel allowlist, Ed25519 signature verification,
 *   and grounded OCCULTA1337 refusal guardrails.
 */
import { composeLocalAnswer } from '../../assets/concierge-rag.mjs'

const ALLOWED_KINDS = new Set(['qa', 'callout', 'clip'])
const ALLOWED_SUBCOMMANDS = new Set(['ask', 'slang', 'loadout', 'map', 'pc', 'help'])

function json(data, status = 200, corsOrigin = '') {
  const headers = { 'Content-Type': 'application/json; charset=utf-8' }
  if (corsOrigin) {
    headers['Access-Control-Allow-Origin'] = corsOrigin
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
    headers['Vary'] = 'Origin'
  }
  return new Response(JSON.stringify(data), { status, headers })
}

export function parseAllowlist(raw) {
  return new Set(
    String(raw || '')
      .split(',')
      .map(s => s.trim())
      .filter(s => /^[0-9]{17,22}$/.test(s))
  )
}

export function hexToBytes(hex) {
  const clean = String(hex || '').trim()
  if (!clean || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) return null
  const out = new Uint8Array(clean.length / 2)
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16)
  }
  return out
}

/**
 * Verifies Discord Ed25519 interaction signatures using Web Crypto API.
 * Returns false on missing/invalid headers, key, or signature.
 */
export async function verifyDiscordSignature({ signatureHex, timestamp, rawBody, publicKeyHex, subtle = globalThis.crypto?.subtle }) {
  if (!signatureHex || !timestamp || !publicKeyHex || !subtle) return false
  const sig = hexToBytes(signatureHex)
  const pub = hexToBytes(publicKeyHex)
  if (!sig || !pub || sig.length !== 64 || pub.length !== 32) return false
  try {
    const key = await subtle.importKey('raw', pub, { name: 'Ed25519' }, false, ['verify'])
    const payload = new TextEncoder().encode(String(timestamp) + String(rawBody || ''))
    return await subtle.verify('Ed25519', key, sig, payload)
  } catch {
    return false
  }
}

export function validateOutboundRelay(payload, allowedChannelIds) {
  if (!payload || typeof payload !== 'object') return { ok: false, error: 'Payload must be an object' }
  if (payload.schemaVersion !== 'occulta.discord.relay.v1') return { ok: false, error: 'Unsupported schemaVersion' }
  if (!ALLOWED_KINDS.has(payload.kind)) return { ok: false, error: 'Invalid relay kind' }
  if (typeof payload.title !== 'string' || !payload.title.trim() || payload.title.length > 120) {
    return { ok: false, error: 'Invalid title' }
  }
  if (typeof payload.summary !== 'string' || !payload.summary.trim() || payload.summary.length > 1200) {
    return { ok: false, error: 'Invalid summary' }
  }
  if (payload.channelId) {
    if (!/^[0-9]{17,22}$/.test(payload.channelId)) return { ok: false, error: 'Malformed channelId' }
    if (allowedChannelIds.size && !allowedChannelIds.has(payload.channelId)) {
      return { ok: false, error: 'Channel not in allowlist', status: 403 }
    }
  } else if (allowedChannelIds.size) {
    return { ok: false, error: 'channelId required when allowlist is configured', status: 403 }
  }
  if (payload.clipUrl && !/^https:\/\/[^\s]+$/.test(payload.clipUrl)) {
    return { ok: false, error: 'clipUrl must use HTTPS' }
  }
  return { ok: true }
}

export function extractSlashCommand(interaction) {
  const name = interaction?.data?.name
  const options = Array.isArray(interaction?.data?.options) ? interaction.data.options : []
  const sub = options[0]
  const subcommand = sub?.name || 'help'
  const queryOpt = Array.isArray(sub?.options) ? sub.options.find(o => o.name === 'query' || o.name === 'term' || o.name === 'topic') : null
  return {
    command: name,
    subcommand,
    query: String(queryOpt?.value || '').trim().slice(0, 400),
    channelId: String(interaction?.channel_id || '')
  }
}

export async function handleWorkerRequest(request, env = {}, knowledgeIndex = { entries: [] }) {
  const url = new URL(request.url)
  const origin = request.headers.get('Origin') || ''
  const allowedOrigin = env.ALLOWED_ORIGIN || 'https://roshanravan.omg.lol'
  const corsOrigin = origin === allowedOrigin ? origin : ''

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsOrigin ? {
        'Access-Control-Allow-Origin': corsOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      } : {}
    })
  }

  if (url.pathname === '/api/health') {
    return json({
      ok: true,
      service: 'occulta1337-concierge-bridge',
      bridgeEnabled: env.DISCORD_BRIDGE_ENABLED === 'true',
      turnstileConfigured: Boolean(env.TURNSTILE_SECRET_KEY),
      allowlistCount: parseAllowlist(env.ALLOWED_CHANNEL_IDS).size
    }, 200, corsOrigin)
  }

  if (env.DISCORD_BRIDGE_ENABLED !== 'true') {
    return json({
      ok: false,
      error: 'OCCULTA1337 Discord Bridge is disabled by default. Set DISCORD_BRIDGE_ENABLED="true" after configuring secrets and channel allowlists.'
    }, 503, corsOrigin)
  }

  const allowlist = parseAllowlist(env.ALLOWED_CHANNEL_IDS)

  // Inbound Discord slash interactions
  if (url.pathname === '/api/discord/interactions' && request.method === 'POST') {
    const rawBody = await request.text()
    const validSig = await verifyDiscordSignature({
      signatureHex: request.headers.get('X-Signature-Ed25519'),
      timestamp: request.headers.get('X-Signature-Timestamp'),
      rawBody,
      publicKeyHex: env.DISCORD_PUBLIC_KEY
    })
    if (!validSig) return json({ error: 'Invalid Discord request signature' }, 401)

    let interaction
    try { interaction = JSON.parse(rawBody) } catch { return json({ error: 'Invalid JSON' }, 400) }

    // Discord PING verification handshake
    if (interaction.type === 1) return json({ type: 1 }, 200)

    if (interaction.type === 2) {
      const parsed = extractSlashCommand(interaction)
      if (parsed.command !== 'occulta' || !ALLOWED_SUBCOMMANDS.has(parsed.subcommand)) {
        return json({ type: 4, data: { flags: 64, content: 'Unknown command. Try `/occulta help`.' } }, 200)
      }
      if (allowlist.size && !allowlist.has(parsed.channelId)) {
        return json({ type: 4, data: { flags: 64, content: 'OCCULTA AI is restricted to allowlisted channels.' } }, 200)
      }
      const modeMap = { ask: 'all', slang: 'slang', loadout: 'loadouts', map: 'maps', pc: 'pc', help: 'all' }
      const q = parsed.subcommand === 'help' ? 'OCCULTA1337 canonical URLs and Legendary Misfits' : parsed.query
      const result = composeLocalAnswer(q, knowledgeIndex, { mode: modeMap[parsed.subcommand], limit: 2 })
      const citeText = result.citations.length
        ? '\n\nSources: ' + result.citations.map(c => `${c.title} (${c.sourceFile})`).join(' · ')
        : ''
      return json({
        type: 4,
        data: {
          content: `${result.answer}${citeText}`.slice(0, 1950),
          flags: 64
        }
      }, 200)
    }

    return json({ error: 'Unsupported interaction type' }, 400)
  }

  // Outbound owner-authorized relay stub
  if (url.pathname === '/api/discord/relay' && request.method === 'POST') {
    const auth = request.headers.get('Authorization') || ''
    if (!env.BRIDGE_OWNER_TOKEN || auth !== `Bearer ${env.BRIDGE_OWNER_TOKEN}`) {
      return json({ error: 'Owner authorization required' }, 401, corsOrigin)
    }
    let payload
    try { payload = await request.json() } catch { return json({ error: 'Invalid JSON' }, 400, corsOrigin) }
    const check = validateOutboundRelay(payload, allowlist)
    if (!check.ok) return json({ error: check.error }, check.status || 400, corsOrigin)

    if (!env.DISCORD_WEBHOOK_URL) {
      return json({
        ok: true,
        dryRun: true,
        message: 'Validated relay payload (DISCORD_WEBHOOK_URL secret not configured; no message sent).'
      }, 202, corsOrigin)
    }
    return json({ ok: true, queued: false, message: 'Outbound webhook dispatch intentionally left as stub pending AI-07 audit.' }, 202, corsOrigin)
  }

  return json({ error: 'Not found' }, 404, corsOrigin)
}

export default {
  async fetch(request, env) {
    return handleWorkerRequest(request, env)
  }
}

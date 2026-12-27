/**
 * Adapter layer for OCCULTA1337 AI Concierge.
 * - Default: 100% offline deterministic local RAG (zero external requests, zero secrets).
 * - Optional: Hosted Cloudflare Worker proxy (CORS-safe POST + optional Turnstile + client rate limit).
 * - Optional: Discord Bridge payload builders (disabled by default; manual draft copy when disabled).
 */
import { composeLocalAnswer } from './concierge-rag.mjs'

export const DEFAULT_CONCIERGE_CONFIG = Object.freeze({
  endpoint: '', // Optional Cloudflare Worker URL, e.g. https://occulta-ai.<account>.workers.dev/api/chat
  turnstileSiteKey: '', // Optional public Cloudflare Turnstile site key (never put secret keys in frontend)
  timeoutMs: 12000,
  maxRequestsPerMinute: 12,
  discordBridgeEnabled: false,
  discordWebhookProxy: '' // Never place raw Discord webhook URLs or bot tokens in frontend code
})

export function readConciergeConfig(globalObj = globalThis) {
  const custom = globalObj?.OCCULTA_CONCIERGE_CONFIG
  if (!custom || typeof custom !== 'object') return { ...DEFAULT_CONCIERGE_CONFIG }
  return {
    endpoint: typeof custom.endpoint === 'string' && /^https:\/\/[^\s]+$/.test(custom.endpoint) ? custom.endpoint : '',
    turnstileSiteKey: typeof custom.turnstileSiteKey === 'string' ? custom.turnstileSiteKey.trim() : '',
    timeoutMs: Number.isFinite(custom.timeoutMs) && custom.timeoutMs >= 2000 && custom.timeoutMs <= 30000 ? custom.timeoutMs : DEFAULT_CONCIERGE_CONFIG.timeoutMs,
    maxRequestsPerMinute: Number.isFinite(custom.maxRequestsPerMinute) && custom.maxRequestsPerMinute >= 1 && custom.maxRequestsPerMinute <= 60 ? custom.maxRequestsPerMinute : DEFAULT_CONCIERGE_CONFIG.maxRequestsPerMinute,
    discordBridgeEnabled: custom.discordBridgeEnabled === true,
    discordWebhookProxy: typeof custom.discordWebhookProxy === 'string' && /^https:\/\/[^\s]+$/.test(custom.discordWebhookProxy) ? custom.discordWebhookProxy : ''
  }
}

export class RateLimiter {
  constructor(maxPerMinute = 12, nowFn = () => Date.now()) {
    this.maxPerMinute = maxPerMinute
    this.nowFn = nowFn
    this.timestamps = []
  }
  allow() {
    const now = this.nowFn()
    this.timestamps = this.timestamps.filter(ts => now - ts < 60000)
    if (this.timestamps.length >= this.maxPerMinute) return false
    this.timestamps.push(now)
    return true
  }
  remaining() {
    const now = this.nowFn()
    this.timestamps = this.timestamps.filter(ts => now - ts < 60000)
    return Math.max(0, this.maxPerMinute - this.timestamps.length)
  }
}

export async function queryConcierge({
  query,
  mode = 'all',
  index,
  config = DEFAULT_CONCIERGE_CONFIG,
  rateLimiter = null,
  fetchImpl = globalThis.fetch,
  isOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false),
  getTurnstileToken = null
}) {
  // Always compute grounded local retrieval + refusal check first.
  const local = composeLocalAnswer(query, index, { mode, limit: 4 })

  // If no hosted endpoint is configured, or device is offline, or topic is hard-gated, stay 100% local.
  if (!config.endpoint || !isOnline() || local.gated) {
    return {
      ...local,
      transport: !config.endpoint ? 'offline-local' : (!isOnline() ? 'offline-fallback' : 'local-guardrail')
    }
  }

  if (rateLimiter && !rateLimiter.allow()) {
    return {
      ...local,
      transport: 'rate-limited-fallback',
      notice: 'Hosted AI rate limit reached on this browser; showing verified offline repository answer instead.'
    }
  }

  try {
    let cfTurnstileToken = ''
    if (config.turnstileSiteKey && typeof getTurnstileToken === 'function') {
      cfTurnstileToken = String((await getTurnstileToken(config.turnstileSiteKey)) || '')
    }
    const controller = typeof AbortController === 'function' ? new AbortController() : null
    const timer = controller ? setTimeout(() => controller.abort(), config.timeoutMs || 12000) : null
    try {
      const response = await fetchImpl(config.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: String(query || '').slice(0, 600),
          mode,
          citations: local.citations,
          cf_turnstile_token: cfTurnstileToken || undefined
        }),
        signal: controller?.signal
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const payload = await response.json()
      if (!payload || typeof payload.answer !== 'string' || !payload.answer.trim()) {
        throw new Error('Malformed hosted AI payload')
      }
      return {
        provider: payload.provider || 'hosted-worker',
        transport: 'hosted-worker',
        gated: Boolean(payload.gated),
        gateCode: payload.gateCode || null,
        gateTitle: payload.gateTitle || '',
        answer: payload.answer.trim(),
        citations: Array.isArray(payload.citations) && payload.citations.length ? payload.citations : local.citations,
        followUps: Array.isArray(payload.followUps) && payload.followUps.length ? payload.followUps : local.followUps
      }
    } finally {
      if (timer) clearTimeout(timer)
    }
  } catch {
    return {
      ...local,
      transport: 'hosted-error-fallback',
      notice: 'Hosted AI endpoint unavailable; fell back to verified offline repository knowledge.'
    }
  }
}

/**
 * Builds a clean, privacy-safe Discord relay draft matching tools/discord-bridge/schema.json.
 * Never transmits anything unless the owner enables and configures a verified server-side bridge.
 */
export function buildDiscordRelayDraft({ kind = 'qa', title, summary, citations = [], channelAlias = 'squad-intel' }) {
  const allowedKinds = new Set(['qa', 'callout', 'clip'])
  const cleanKind = allowedKinds.has(kind) ? kind : 'qa'
  const cleanTitle = String(title || 'OCCULTA1337 Intel').replace(/[\r\n]+/g, ' ').trim().slice(0, 120)
  const cleanSummary = String(summary || '').trim().slice(0, 1200)
  const cleanCitations = (Array.isArray(citations) ? citations : [])
    .slice(0, 4)
    .map(c => ({
      title: String(c.title || '').slice(0, 100),
      sourceFile: String(c.sourceFile || '').slice(0, 120),
      url: c.href
        ? new URL(c.href, 'https://roshanravan.omg.lol/occulta1337/').href
        : 'https://roshanravan.omg.lol/occulta1337/'
    }))

  return {
    schemaVersion: 'occulta.discord.relay.v1',
    kind: cleanKind,
    channelAlias: String(channelAlias || 'squad-intel').replace(/[^a-z0-9_-]/gi, '').slice(0, 40) || 'squad-intel',
    title: cleanTitle,
    summary: cleanSummary,
    citations: cleanCitations,
    sourceUrl: 'https://roshanravan.omg.lol/occulta1337/',
    bridgeEnabled: false
  }
}

export function formatDiscordDraftText(draft) {
  const lines = [`**${draft.title}**`, '', draft.summary]
  if (draft.citations?.length) {
    lines.push('', 'Sources:')
    for (const c of draft.citations) lines.push(`- ${c.title} (${c.sourceFile}) — ${c.url}`)
  }
  return lines.join('\n')
}

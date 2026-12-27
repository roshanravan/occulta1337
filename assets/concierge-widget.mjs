/**
 * OCCULTA1337 AI Concierge Widget (Grounded Offline-First + Optional Worker + Discord Draft Bridge)
 * Inspired by Smart Jewelry Concierge (#aiDrawer) UX, styled in dark tactical-orange (#101417 / #FF9140)
 * while respecting active HQ theme tokens and high-contrast reading settings.
 */
import { CONCIERGE_MODES, STARTER_CHIPS } from './concierge-rag.mjs'
import {
  RateLimiter,
  buildDiscordRelayDraft,
  formatDiscordDraftText,
  queryConcierge,
  readConciergeConfig
} from './concierge-adapter.mjs'

const STYLE_ID = 'occulta-concierge-styles'
const INDEX_URL = './data/occulta-knowledge-index.json'

function detectInitialMode() {
  const view = new URLSearchParams(location.search).get('view') || ''
  if (view === 'strategies') return 'tactics'
  if (view === 'tools') return 'pc'
  if (view === 'slang') return 'slang'
  if (view === 'maps') return 'maps'
  if (view === 'profile') {
    if (location.hash === '#community') return 'community'
    if (location.hash === '#gallery' || location.hash === '#rig') return 'pc'
    return 'loadouts'
  }
  return 'all'
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = `
#occulta-ai-toggle{position:fixed;right:12px;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 54px);z-index:20;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:10px 14px;border-radius:999px;border:1px solid var(--accent,#ff9140);background:var(--bg,#101417);color:var(--accent,#ff9140);font:700 .88rem/1.2 system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px #0009}
#occulta-ai-toggle:hover{background:var(--panel,#171e24)}
#occulta-ai-toggle:focus-visible{outline:3px solid var(--accent,#ff9140);outline-offset:3px}
#occulta-ai-backdrop{position:fixed;inset:0;z-index:29;background:#000a}
#occulta-ai-backdrop[hidden]{display:none!important}
#occulta-ai-drawer{position:fixed;top:0;right:0;bottom:0;z-index:30;width:min(440px,100vw);max-width:100vw;display:flex;flex-direction:column;background:var(--bg,#101417);color:#f1f4f5;border-left:1px solid var(--line,#303b43);box-shadow:-12px 0 36px #000c;overflow:hidden}
#occulta-ai-drawer[hidden]{display:none!important}
.occulta-ai-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line,#303b43);background:var(--panel,#171e24)}
.occulta-ai-head h2{margin:0;font-size:1.05rem;line-height:1.25;color:var(--accent,#ff9140);letter-spacing:.04em}
.occulta-ai-sub{font-size:.78rem;color:var(--muted,#aab7bf);margin:2px 0 0}
.occulta-ai-close{min-width:44px;min-height:44px;border:1px solid var(--line,#303b43);border-radius:8px;background:var(--bg,#101417);color:#f1f4f5;cursor:pointer;font-weight:700}
.occulta-ai-modes{display:flex;flex-wrap:wrap;gap:6px;padding:10px 14px;border-bottom:1px solid var(--line,#303b43);background:var(--bg,#101417)}
.occulta-ai-modes button{min-height:36px;padding:5px 10px;border-radius:999px;border:1px solid var(--line,#303b43);background:var(--panel,#171e24);color:#f1f4f5;font-size:.8rem;cursor:pointer}
.occulta-ai-modes button[aria-pressed="true"]{border-color:var(--accent,#ff9140);background:var(--accent,#ff9140);color:#101417;font-weight:700}
.occulta-ai-log{flex:1 1 auto;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:12px}
.occulta-ai-msg{border:1px solid var(--line,#303b43);border-radius:10px;padding:12px;background:var(--panel,#171e24);overflow-wrap:anywhere}
.occulta-ai-msg.user{align-self:flex-end;max-width:90%;border-color:var(--accent,#ff9140);background:var(--bg,#101417)}
.occulta-ai-msg.gated{border-left:4px solid var(--accent,#ff9140)}
.occulta-ai-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:6px;font:700 .72rem/1.3 ui-monospace,monospace;color:var(--accent,#ff9140);text-transform:uppercase;letter-spacing:.05em}
.occulta-ai-body{margin:0;white-space:pre-line;font-size:.9rem;line-height:1.5;color:#f1f4f5}
.occulta-ai-cites{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.occulta-ai-cites a{display:inline-flex;align-items:center;min-height:36px;padding:4px 10px;border-radius:6px;border:1px solid var(--line,#303b43);background:var(--bg,#101417);color:var(--accent,#ff9140);font-size:.78rem;text-decoration:underline}
.occulta-ai-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.occulta-ai-actions button{min-height:36px;padding:4px 10px;border-radius:6px;border:1px solid var(--line,#303b43);background:var(--bg,#101417);color:#f1f4f5;font-size:.78rem;cursor:pointer}
.occulta-ai-chips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 14px;border-top:1px solid var(--line,#303b43);background:var(--panel,#171e24)}
.occulta-ai-chips button{min-height:36px;padding:6px 10px;border-radius:999px;border:1px solid var(--line,#303b43);background:var(--bg,#101417);color:#f1f4f5;font-size:.78rem;text-align:left;cursor:pointer}
.occulta-ai-chips button:hover{border-color:var(--accent,#ff9140)}
.occulta-ai-form{display:flex;gap:8px;padding:12px 14px max(12px,env(safe-area-inset-bottom));border-top:1px solid var(--line,#303b43);background:var(--panel,#171e24)}
.occulta-ai-form input{flex:1 1 auto;min-width:0;min-height:44px;padding:8px 12px;border-radius:8px;border:1px solid var(--line,#303b43);background:var(--bg,#101417);color:#f1f4f5;font:inherit}
.occulta-ai-form button{min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid var(--accent,#ff9140);background:var(--accent,#ff9140);color:#101417;font-weight:700;cursor:pointer}
.occulta-ai-status{padding:0 14px 8px;margin:0;font-size:.76rem;color:var(--muted,#aab7bf);background:var(--panel,#171e24)}
#occulta-ai-drawer :focus-visible{outline:2px solid var(--accent,#ff9140);outline-offset:2px}
body[data-reading-contrast="true"] #occulta-ai-drawer{background:#101418;color:#fff}
body[data-reading-contrast="true"] .occulta-ai-sub,body[data-reading-contrast="true"] .occulta-ai-status{color:#fff}
@media(max-width:480px){#occulta-ai-toggle{padding:8px 12px;font-size:.82rem}}
`
  document.head.append(style)
}

function getFocusable(root) {
  return [...root.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')]
    .filter(el => !el.hidden && el.offsetParent !== null)
}

export function mountConciergeWidget() {
  if (document.getElementById('occulta-ai-toggle')) return
  injectStyles()

  const config = readConciergeConfig()
  const limiter = new RateLimiter(config.maxRequestsPerMinute)
  let currentMode = detectInitialMode()
  let knowledgeIndex = null
  let indexPromise = null
  let lastTrigger = null

  const toggle = document.createElement('button')
  toggle.id = 'occulta-ai-toggle'
  toggle.type = 'button'
  toggle.setAttribute('aria-haspopup', 'dialog')
  toggle.setAttribute('aria-expanded', 'false')
  toggle.setAttribute('aria-controls', 'occulta-ai-drawer')
  toggle.setAttribute('aria-label', 'Open OCCULTA AI Concierge')
  toggle.textContent = '✦ OCCULTA AI'

  const backdrop = document.createElement('div')
  backdrop.id = 'occulta-ai-backdrop'
  backdrop.hidden = true

  const drawer = document.createElement('aside')
  drawer.id = 'occulta-ai-drawer'
  drawer.setAttribute('role', 'dialog')
  drawer.setAttribute('aria-modal', 'true')
  drawer.setAttribute('aria-labelledby', 'occulta-ai-title')
  drawer.hidden = true

  const head = document.createElement('div')
  head.className = 'occulta-ai-head'
  const headText = document.createElement('div')
  const title = document.createElement('h2')
  title.id = 'occulta-ai-title'
  title.textContent = 'OCCULTA // AI CONCIERGE'
  const sub = document.createElement('p')
  sub.className = 'occulta-ai-sub'
  sub.textContent = config.endpoint
    ? 'Grounded HQ retrieval + hosted Worker proxy (offline fallback ready)'
    : 'Offline grounded HQ retrieval · citations enforced · Discord bridge standby'
  headText.append(title, sub)

  const closeBtn = document.createElement('button')
  closeBtn.id = 'occulta-ai-close'
  closeBtn.className = 'occulta-ai-close'
  closeBtn.type = 'button'
  closeBtn.setAttribute('aria-label', 'Close OCCULTA AI Concierge')
  closeBtn.textContent = '✕'
  head.append(headText, closeBtn)

  const modeBar = document.createElement('div')
  modeBar.className = 'occulta-ai-modes'
  modeBar.setAttribute('role', 'group')
  modeBar.setAttribute('aria-label', 'Concierge topic mode')

  const log = document.createElement('div')
  log.id = 'occulta-ai-log'
  log.className = 'occulta-ai-log'
  log.setAttribute('aria-live', 'polite')

  const chipsWrap = document.createElement('div')
  chipsWrap.id = 'occulta-ai-chips'
  chipsWrap.className = 'occulta-ai-chips'
  chipsWrap.setAttribute('role', 'group')
  chipsWrap.setAttribute('aria-label', 'Suggested questions')

  const form = document.createElement('form')
  form.id = 'occulta-ai-form'
  form.className = 'occulta-ai-form'
  const input = document.createElement('input')
  input.id = 'occulta-ai-input'
  input.type = 'search'
  input.maxLength = 400
  input.placeholder = 'Ask about doctrine, slang, maps, loadouts, PC…'
  input.setAttribute('aria-label', 'Ask OCCULTA AI Concierge')
  const sendBtn = document.createElement('button')
  sendBtn.id = 'occulta-ai-send'
  sendBtn.type = 'submit'
  sendBtn.textContent = 'Ask'
  form.append(input, sendBtn)

  const statusLine = document.createElement('p')
  statusLine.id = 'occulta-ai-status'
  statusLine.className = 'occulta-ai-status'
  statusLine.setAttribute('role', 'status')

  drawer.append(head, modeBar, log, chipsWrap, form, statusLine)
  document.body.append(toggle, backdrop, drawer)

  async function ensureIndex() {
    if (knowledgeIndex) return knowledgeIndex
    if (!indexPromise) {
      statusLine.textContent = 'Loading verified HQ knowledge index…'
      indexPromise = fetch(INDEX_URL)
        .then(r => {
          if (!r.ok) throw new Error('Index HTTP ' + r.status)
          return r.json()
        })
        .then(data => {
          knowledgeIndex = data
          statusLine.textContent = `Ready · ${data.entryCount} verified HQ entries indexed (offline capable).`
          return data
        })
        .catch(() => {
          indexPromise = null
          statusLine.textContent = 'Knowledge index unavailable. Reconnect once to cache offline files.'
          return { entries: [] }
        })
    }
    return indexPromise
  }

  function renderModes() {
    modeBar.replaceChildren()
    for (const m of CONCIERGE_MODES) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.dataset.conciergeMode = m.id
      btn.setAttribute('aria-pressed', String(m.id === currentMode))
      btn.textContent = m.label
      btn.onclick = () => {
        currentMode = m.id
        renderModes()
        renderChips(STARTER_CHIPS[currentMode] || STARTER_CHIPS.all)
      }
      modeBar.append(btn)
    }
  }

  function renderChips(list) {
    chipsWrap.replaceChildren()
    for (const prompt of list.slice(0, 4)) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.textContent = prompt
      btn.onclick = () => submitQuestion(prompt)
      chipsWrap.append(btn)
    }
  }

  function appendUserMessage(text) {
    const msg = document.createElement('article')
    msg.className = 'occulta-ai-msg user'
    const meta = document.createElement('div')
    meta.className = 'occulta-ai-meta'
    meta.textContent = 'You'
    const body = document.createElement('p')
    body.className = 'occulta-ai-body'
    body.textContent = text
    msg.append(meta, body)
    log.append(msg)
    log.scrollTop = log.scrollHeight
  }

  function appendAssistantMessage(result, askedQuestion) {
    const msg = document.createElement('article')
    msg.className = 'occulta-ai-msg' + (result.gated ? ' gated' : '')

    const meta = document.createElement('div')
    meta.className = 'occulta-ai-meta'
    const modeTag = result.transport === 'hosted-worker' ? 'Hosted Worker' : 'Offline Grounded'
    meta.textContent = result.gated
      ? `${modeTag} · ${result.gateTitle || 'Unverified / Gated'}`
      : `${modeTag} · Cited`

    const body = document.createElement('p')
    body.className = 'occulta-ai-body'
    body.textContent = result.answer
    msg.append(meta, body)

    if (result.notice) {
      const note = document.createElement('p')
      note.className = 'occulta-ai-sub'
      note.textContent = result.notice
      msg.append(note)
    }

    if (result.citations?.length) {
      const cites = document.createElement('div')
      cites.className = 'occulta-ai-cites'
      for (const c of result.citations) {
        const link = document.createElement('a')
        link.href = c.href
        link.textContent = `${c.title} (${c.sourceFile})`
        link.addEventListener('click', () => closeDrawer(false))
        cites.append(link)
      }
      msg.append(cites)
    }

    if (askedQuestion) {
      const actions = document.createElement('div')
      actions.className = 'occulta-ai-actions'

      const copyDraftBtn = document.createElement('button')
      copyDraftBtn.type = 'button'
      copyDraftBtn.textContent = 'Copy Discord draft'
      copyDraftBtn.onclick = async () => {
        const draft = buildDiscordRelayDraft({
          kind: 'qa',
          title: askedQuestion,
          summary: result.answer,
          citations: result.citations
        })
        const text = formatDiscordDraftText(draft)
        try {
          await navigator.clipboard.writeText(text)
          copyDraftBtn.textContent = 'Draft copied'
          statusLine.textContent = 'Copied grounded Discord relay draft (bridge disabled by default; nothing transmitted).'
          setTimeout(() => { copyDraftBtn.textContent = 'Copy Discord draft' }, 1600)
        } catch {
          statusLine.textContent = 'Clipboard unavailable in this browser context.'
        }
      }
      actions.append(copyDraftBtn)
      msg.append(actions)
    }

    log.append(msg)
    log.scrollTop = log.scrollHeight
  }

  function ensureWelcome() {
    if (log.children.length > 0) return
    appendAssistantMessage({
      transport: 'offline-local',
      gated: false,
      answer: 'Welcome to OCCULTA // AI Concierge. Every answer is grounded in verified public repository data (doctrine, Fieldcraft, 173 slang/comms terms, 20 maps, PC tools, and 41 screened loadout captures). Unverified weapon stats and blocked APIs are refused transparently.',
      citations: [
        { title: 'OCCULTA Doctrine', sourceFile: 'index.html', href: './?view=strategies#doctrine' },
        { title: 'Weapon Data Policy', sourceFile: 'docs/weapon-data-policy.md', href: './?view=tools#weapon-intelligence' }
      ]
    }, '')
  }

  async function submitQuestion(rawQuestion) {
    const question = String(rawQuestion || '').trim()
    if (!question) return
    appendUserMessage(question)
    input.value = ''
    sendBtn.disabled = true
    try {
      const index = await ensureIndex()
      const result = await queryConcierge({
        query: question,
        mode: currentMode,
        index,
        config,
        rateLimiter: limiter
      })
      appendAssistantMessage(result, question)
      statusLine.textContent = result.gated
        ? 'Refusal guardrail active: unverified/gated topic preserved.'
        : `Answered with ${result.citations.length} verified citation${result.citations.length === 1 ? '' : 's'}.`
    } finally {
      sendBtn.disabled = false
      if (!drawer.hidden) input.focus()
    }
  }

  function openDrawer() {
    lastTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : toggle
    drawer.hidden = false
    backdrop.hidden = false
    toggle.setAttribute('aria-expanded', 'true')
    renderModes()
    renderChips(STARTER_CHIPS[currentMode] || STARTER_CHIPS.all)
    ensureWelcome()
    ensureIndex()
    input.focus()
  }

  function closeDrawer(restoreFocus = true) {
    if (drawer.hidden) return
    drawer.hidden = true
    backdrop.hidden = true
    toggle.setAttribute('aria-expanded', 'false')
    if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus()
    }
  }

  toggle.addEventListener('click', () => {
    if (drawer.hidden) openDrawer()
    else closeDrawer(true)
  })
  closeBtn.addEventListener('click', () => closeDrawer(true))
  backdrop.addEventListener('click', () => closeDrawer(true))

  drawer.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault()
      closeDrawer(true)
      return
    }
    if (e.key === 'Tab') {
      const focusable = getFocusable(drawer)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  })

  form.addEventListener('submit', e => {
    e.preventDefault()
    submitQuestion(input.value)
  })
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountConciergeWidget, { once: true })
  } else {
    mountConciergeWidget()
  }
}

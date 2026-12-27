# OCCULTA1337 v5.14.0 — Autonomous Release Notes (2026-12-27)

## Summary
Shipped `v5.14.0` directly on `main` after reconciling local Git state, hardening the Windows Playwright test harness, building the offline-first grounded **OCCULTA AI Concierge** widget + **Discord Bridge** contract (disabled by default), applying safe UX/accessibility/PWA polish, and passing the full automated Node and Playwright Chromium regression suites.

## What Changed

### 1. Local Git Hygiene & Sync
- Confirmed `docs/development/v5.10.0-hold.patch` was obsolete (`v5.10.0` shipped at `dca9310`; production had progressed to `v5.13.8`) and removed it cleanly.
- Fast-forwarded local `main` cleanly from `71e8371` → `1e63b6d` (incorporating `origin/main` `55c61a0` + v5.13.8 tracking commit `1e63b6d`) without history rewrites or force-pushes.
- Updated `docs/public-address.md` to confirm `https://roshanravan.omg.lol/occulta1337/` as canonical primary URL and `https://roshanravan.github.io/occulta1337/` as fallback/origin.

### 2. Windows Playwright Runner Hardening
- `tests/browser/serve.py`: Enabled `daemon_threads`, `allow_reuse_address`, clean `SIGTERM`/`SIGINT` handling, quiet logging (`OCCULTA_SERVE_QUIET=1`), and suppression of benign Windows client-disconnect errors (`WinError 10053`/`10054`, `BrokenPipeError`).
- `tests/browser/run_local.py`: Added pre-flight port `8080` occupancy check, default quiet server logs (`--verbose` opt-in), and timeout-guarded server teardown (`terminate()` → 5s wait → `kill()` fallback).

### 3. OCCULTA1337 AI Concierge Widget & Discord Bridge Contract
- `tools/build_knowledge_index.mjs` → `data/occulta-knowledge-index.json`: Deterministic generator building 221 verified public entries strictly from repo sources (OCCULTA Doctrine, Strategy Board, 10 Fieldcraft cards, 173 slang/comms terms preserving `GTFO`, 20 documented maps, PC optimization playbook & calculators, 24 audited hardware entries, 41 screened historical loadout captures, Legendary Misfits HQ, Weapon Data Policy, and roadmap status).
- `assets/concierge-rag.mjs`: Pure retrieval engine with mode boosting, source citations, and explicit refusal guardrails for unverified weapon numerical stats (`Sym.gg` reference-only), blocked live BF6 Player API queries (`CP11` HTTP 404), conflicting tank/IFV seat capacity (`CP03`), raw private archives/PII, and hardware photo licensing (`CP09/S84`).
- `assets/concierge-adapter.mjs`: Offline-first local RAG default, optional CORS-safe Cloudflare Worker proxy + Turnstile + client-side `RateLimiter` hooks with automatic offline fallback, and local-only Discord relay draft formatting.
- `assets/concierge-widget.mjs`: Accessible floating drawer (`#occulta-ai-toggle` / `#occulta-ai-drawer`) styled in dark tactical-orange (`#101417` / `#FF9140`) while honoring all 6 HQ themes and high-contrast reading mode, with context-aware modes, starter chips, `Tab`/`Shift+Tab` focus trap, `Escape` close with focus restoration, clickable source citations, lazy index loading, and full offline support.
- `docs/discord-bridge.md`, `tools/discord-bridge/schema.json`, `tools/discord-bridge/worker.mjs`, `tools/discord-bridge/wrangler.toml.example`: Opt-in Discord Bridge specification and minimal Cloudflare Worker stub (**disabled by default**, zero hardcoded secrets, Ed25519 signature verification via Web Crypto, and strict channel ID allowlist).

### 4. Safe UX, A11y & PWA Polish
- Added non-intrusive `#pwa-update-toast` (`role="status"`) for staged service worker updates with opt-in `"Refresh to update"` (`skip-waiting`) and `"Dismiss"` buttons.
- Added keyboard focus trapping and return-focus restoration on `#gear-viewer` modal dialog.
- Improved `#hq-search` heading exact/prefix match ranking while preserving accessible result-count announcements and keyboard controls.
- Upgraded service worker cache namespace to `occulta-hq-v5.14.0` (103 cached public assets), retiring older `occulta-hq-*` caches and preserving all local user data and unrelated caches.

### 5. Owner Review Queue
- Created `docs/ANTIGRAVITY_IMPROVEMENTS_FOR_REVIEW.md` listing 8 higher-risk / external-dependency items NOT auto-applied tonight (hosted Worker deployment, Discord bot activation, hardware photo shoot, missing CP08 loadout screenshots, CP07 licensing outreach, CP11 Player API evaluation, manual screen-reader/OS-PWA checks, and separate `roshanravan.github.io` terminal shortcuts) with `[ ] APPROVE / [ ] REJECT` checkboxes.

## Verification Results
- **Syntax checks (`node --check`):** All `assets/*.mjs`, `sw.js`, `tools/build_knowledge_index.mjs`, and `tools/discord-bridge/worker.mjs` passed.
- **Node test suite (`node --test tests/*.test.mjs`):** **94 passed, 0 failed** (including 6 new suites in `tests/concierge.test.mjs`).
- **Playwright Chromium suite (`python tests/browser/run_local.py`):** **96 passed, 0 failed, 1 skipped** (opt-in live Pages smoke test), including full 320px–3440px viewport audit, 6-theme contrast checks, offline AI Concierge tests, and native `v5.13.8 → v5.14.0` & `v5.9.0 → v5.14.0` cache migration tests.

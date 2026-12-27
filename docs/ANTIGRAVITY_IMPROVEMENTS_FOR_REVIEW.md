# Antigravity Improvements Queue — For Owner Review

Generated during the autonomous `v5.14.0` overnight pass (`2026-12-27`). Items below were **intentionally NOT auto-applied** because they involve external accounts/billing, third-party licensing, owner-supplied private media, or architectural choices requiring your sign-off.

Mark `[x] APPROVE` or `[x] REJECT` on any item you want handled next.

---

## 1. Deploy Hosted Cloudflare Worker for OCCULTA1337 AI Concierge (CP13 / AI-02)
- **What:** Deploy `tools/discord-bridge/worker.mjs` (expanded with `/api/chat` LLM routing modeled on Rayan Gems Concierge's dual-provider failover) to Cloudflare Workers with `ALLOWED_ORIGIN = "https://roshanravan.omg.lol"`, encrypted provider secret(s), and optional Cloudflare Turnstile (`TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`).
- **Pros:** Upgrades the Concierge from deterministic offline retrieval to full natural-language synthesis while keeping offline local RAG as automatic fallback; supports Turnstile anti-bot and rate-limit enforcement.
- **Cons:** Requires Cloudflare account deployment and either Cloudflare Workers AI free-tier quota or owner-supplied Gemini/OpenAI API keys (API billing is separate from ChatGPT Plus).
- **Effort:** Medium (2–4 hours, including AI-07 security/red-team pass).
- **Decision:**
  - `[ ] APPROVE`
  - `[ ] REJECT`

---

## 2. Activate Legendary Misfits Discord Bot & Slash Commands (CP13 / AI-05 & AI-06)
- **What:** Register a Discord Application (`applications.commands` scope only, zero administrator permissions), set `DISCORD_PUBLIC_KEY` and `ALLOWED_CHANNEL_IDS` in Cloudflare Worker secrets, flip `DISCORD_BRIDGE_ENABLED = "true"`, and optionally enable owner-authenticated outbound relays (`/api/discord/relay`).
- **Pros:** Enables `/occulta ask`, `/occulta slang`, `/occulta loadout`, `/occulta map`, and `/occulta pc` directly inside allowlisted Legendary Misfits channels with grounded citations and refusal gates.
- **Cons:** Requires creating/managing a Discord bot app in the Discord Developer Portal, choosing exact allowlisted channel snowflake IDs, and completing the CP13/AI-07 audit before going live.
- **Effort:** Medium–High (4–6 hours for bot setup, permissions review, and audit).
- **Decision:**
  - `[ ] APPROVE`
  - `[ ] REJECT`

---

## 3. Hardware Photography Shoot & Remaining 12 Model IDs (CP09 / S84)
- **What:** Replace the remaining labeled SVG hardware illustrations with owner-taken photographs (or explicitly rights-cleared manufacturer press assets) and confirm the 5 missing colorway/SKU variants (`PNY RTX 5080`, `WD My Cloud Home`, `ROG Falchion Ace 75 HE`, `Razer Viper V4 Pro`, `GameSir G7 HE`) plus 7 unspecified items (`2TB internal SSD`, desk, chair, lumbar pillow, wrist rests, mini fridge, Count Dooku lightsaber).
- **Pros:** Closes the single biggest visual gap in CP09 (`S84`) with 100% authentic, legally clear photography matching your exact rig.
- **Cons:** Requires taking/supplying your own photos (or obtaining written redistribution clearance from manufacturers).
- **Effort:** Low code effort (~1 hour to optimize & integrate once photos/IDs are provided); moderate owner prep.
- **Decision:**
  - `[ ] APPROVE`
  - `[ ] REJECT`

---

## 4. Supply Remaining Personal Battlefield 6 Loadout Screenshots (CP08 / S76 & S77)
- **What:** Provide screenshots for the missing class loadout slots (**Engineer Slot 3**, **Recon Slot 2**, **Support Slots 2 & 3**), individual attachment detail screens, and clearer captures for the two blurred weapon screens (**NVO-228E**, **M2010 ESR**) so we can run the same privacy-screening + WebP pipeline used in `v5.13.0`.
- **Pros:** Completes your full class loadout archive and removes tentative flags without guessing or fabricating attachments.
- **Cons:** Requires capturing/exporting the screenshots from Battlefield 6 and sharing them locally (never committing raw originals to Git).
- **Effort:** Low (~1–2 hours once screenshots are provided).
- **Decision:**
  - `[ ] APPROVE`
  - `[ ] REJECT`

---

## 5. Weapon Lab Third-Party Licensing Outreach & Patch Verification (CP07 / S58–S70)
- **What:** Contact maintainers of MIT/community BF6 weapon datasets (`Skhmt/bf6stats`, `bdeland/bf6_guns`, or `Sym.gg` / `Dr. Smiley Henry`) to confirm redistribution terms and verify at least one independent patch-matched measurement before enabling numerical presets in Weapon Intelligence Lab.
- **Pros:** Unlocks the core CP07 numerical comparison tables, falloff curves, and preset comparisons legitimately.
- **Cons:** Dependent on third-party responses and ongoing Battlefield 6 patch maintenance.
- **Effort:** Medium–High (external outreach + data schema verification).
- **Decision:**
  - `[ ] APPROVE`
  - `[ ] REJECT`

---

## 6. Alternative Player Stats Provider Evaluation (CP11 / S93–S99)
- **What:** Evaluate `api.gametools.network` or another documented Battlefield 6 stats provider (terms, CORS, rate limits, caching via Worker proxy) since the previous EA/Tracker probe returned HTTP `404`.
- **Pros:** Could eventually power a live Battlefield 6 player dossier card without scraping or violating ToS.
- **Cons:** Third-party BF6 endpoints frequently break or restrict automated/client calls; requires server-side caching to stay within rate limits.
- **Effort:** Medium (2–4 hours feasibility R&D).
- **Decision:**
  - `[ ] APPROVE`
  - `[ ] REJECT`

---

## 7. Manual Screen-Reader Speech & OS-Installed PWA Verification (CP12 / S104 & S106)
- **What:** Run a short manual pass with Windows Narrator or NVDA across the homepage, focused views, and the new OCCULTA AI Concierge drawer (`S104`), plus an OS-installed Chromium/Edge PWA shortcut cold-offline launch test (`S106`).
- **Pros:** Formally closes the last two human-verification gates on `S104` and `S106` (automated `axe-core` and Chromium app-mode checks already pass).
- **Cons:** Cannot be fully replaced by headless automation; requires ~15 minutes of manual verification on your desktop/phone.
- **Effort:** Low (15–20 minutes manual check).
- **Decision:**
  - `[ ] APPROVE`
  - `[ ] REJECT`

---

## 8. Cross-Repo Companion Shortcuts on `roshanravan.github.io` (Separate Repo)
- **What:** Add terminal shortcut commands (`support`/`kofi`, `discord`/`misfits`, `purls`, `ai`) on your separate personal Matrix site (`roshanravan/roshanravan.github.io`) pointing to `roshanravan.omg.lol/occulta1337/` and your `omg.lol` PURLs.
- **Pros:** Tighter navigation between your personal Matrix OS terminal and OCCULTA1337 HQ.
- **Cons:** Out of scope for tonight's `occulta1337`-only authorization (`roshanravan.github.io` was intentionally left untouched).
- **Effort:** Low (~30 minutes in a separate repo task).
- **Decision:**
  - `[ ] APPROVE`
  - `[ ] REJECT`

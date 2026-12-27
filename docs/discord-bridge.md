# OCCULTA1337 Discord Bridge Contract (Disabled by Default)

This document defines the opt-in bridge architecture between **OCCULTA1337 Player HQ** (`https://roshanravan.omg.lol/occulta1337/`) and the **Legendary Misfits** Discord server. It aligns with the owner-approved **CP13 (AI-02, AI-05, AI-06, AI-07)** architectural constraints.

> **Status:** Disabled by default (`DISCORD_BRIDGE_ENABLED = "false"`). No Discord bot token, webhook URL, or API secret is stored in Git or client code.

---

## 1. Security & Privacy Guardrails

1. **Zero secrets in Git or frontend:** `DISCORD_PUBLIC_KEY`, `DISCORD_BOT_TOKEN`, `DISCORD_WEBHOOK_URL`, `TURNSTILE_SECRET_KEY`, and optional AI provider keys must only live in Cloudflare Worker encrypted secrets (`wrangler secret put`).
2. **Ed25519 request signature verification:** Every inbound Discord Interaction (`POST /api/discord/interactions`) must verify `X-Signature-Ed25519` and `X-Signature-Timestamp` against `DISCORD_PUBLIC_KEY` before parsing or responding. Missing or invalid signatures return `401 Unauthorized`.
3. **Channel allowlist:** Inbound and outbound actions only execute when `channel_id` (or mapped alias) appears in `ALLOWED_CHANNEL_IDS`. Unlisted channels are rejected with `403 Forbidden`.
4. **No user impersonation or broad admin scopes:** All messages post under the dedicated bot/webhook identity with minimal scopes (`applications.commands`, `Send Messages` in allowlisted channels only). No unsolicited DMs.
5. **Grounded content & refusal rules:** Responses inherit `assets/concierge-rag.mjs` guardrails—never fabricate unverified weapon TTK/damage stats, live BF6 Player API numbers, private loadout archive records, or unauthorized member info.
6. **Kill switch:** Setting `DISCORD_BRIDGE_ENABLED` to anything other than `"true"` immediately returns `503 Service Unavailable` for both inbound and outbound bridge endpoints without affecting the static GitHub Pages PWA.

---

## 2. Supported Flows & Schema (`tools/discord-bridge/schema.json`)

### A. Outbound Relay (`POST /api/discord/relay`)
Used when an owner-authorized client or control-center action forwards a grounded Q&A snippet, Battlefield callout, or clip highlight to an allowlisted channel:

- **Schema:** `occulta.discord.relay.v1`
- **Allowed `kind`:** `qa` | `callout` | `clip`
- **Required fields:** `schemaVersion`, `kind`, `channelAlias`, `title`, `summary`, `sourceUrl`
- **Optional fields:** `citations[]` (`title`, `sourceFile`, `url`), `clipUrl` (HTTPS only for `kind: "clip"`), `cf_turnstile_token`
- **Safe default in frontend:** When `discordBridgeEnabled: false`, the AI Concierge widget offers **Copy Discord draft** (clipboard only, zero network transmission).

### B. Inbound Slash Commands (`POST /api/discord/interactions`)
Supports Discord Interaction Types `1` (`PING`) and `2` (`APPLICATION_COMMAND`) for `/occulta`:

| Subcommand | Description | Grounded Source |
|---|---|---|
| `/occulta ask <question>` | Grounded HQ Q&A with repo citations & refusal gates | `data/occulta-knowledge-index.json` |
| `/occulta slang <term>` | Look up Battlefield slang & radio callouts (preserves `GTFO`) | `assets/comms-data.mjs` |
| `/occulta loadout <class>` | Summarize verified historical class slots (notes missing slots) | `data/personal-loadouts.json` |
| `/occulta map <name>` | Map terrain, season, vehicles, and play notes | `data/map-catalog.json` |
| `/occulta pc <topic>` | PC optimization playbook & calculator formulas | `index.html`, `assets/math.mjs` |
| `/occulta help` | Canonical URLs, rules, and command summary | `docs/public-address.md` |

---

## 3. Minimal Worker Stub & Deployment Steps (When Owner Approves)

Files in `tools/discord-bridge/`:
- `schema.json` — JSON Schema covering outbound relay and inbound slash payloads.
- `worker.mjs` — Zero-dependency Cloudflare Worker stub implementing the kill switch, CORS origin lock (`https://roshanravan.omg.lol`), Ed25519 signature verification, channel allowlist, payload validation, and grounded local RAG dispatch.
- `wrangler.toml.example` — Non-secret configuration template.

To activate later (only after owner sign-off on `docs/ANTIGRAVITY_IMPROVEMENTS_FOR_REVIEW.md`):
1. Copy `tools/discord-bridge/wrangler.toml.example` to a local untracked `wrangler.toml`.
2. Set encrypted secrets via Wrangler:
   - `wrangler secret put DISCORD_PUBLIC_KEY`
   - `wrangler secret put DISCORD_WEBHOOK_URL` (for outbound relay, if desired)
   - `wrangler secret put TURNSTILE_SECRET_KEY` (optional anti-bot gate)
   - `wrangler secret put BRIDGE_OWNER_TOKEN` (required for owner-only outbound relay)
3. Configure `ALLOWED_CHANNEL_IDS` and flip `DISCORD_BRIDGE_ENABLED = "true"` only after running `AI-07` security verification.

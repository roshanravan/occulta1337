# CP11 — Battlefield 6 Player Statistics API Feasibility Report

**Audit date:** `2026-12-27`  
**Player identity tested:** `occulta1337` (Tracker.gg profile ID `1006523859628`)  
**Origin tested:** `https://roshanravan.omg.lol`

---

## 1. Live Provider Evaluation

| Provider / Endpoint | Auth Needed | CORS (`roshanravan.omg.lol`) | Live Result (`2026-12-27`) | Assessment |
|---|---|---|---|---|
| `https://api.gametools.network/openapi.json` | None | `https://roshanravan.omg.lol` | **HTTP 200** — BF6 (`Santiago`) endpoints documented (`/bf6/stats/`, `/bf6/player/`, `/bf6/profile/`, `/bf6/gameevents/`, `/bf6/servers/`) | **Viable public schema** |
| `https://api.gametools.network/bf6/gameevents/` | None | `https://roshanravan.omg.lol` | **HTTP 200** — Returns live Season 5 (`Season5`, `active: true`) and Battle Pass `BP05` unix timestamps | **Working & integrated (opt-in)** |
| `https://api.gametools.network/bf6/stats/?name=occulta1337&platform=ea` (also `pc`, `steam`) | None | `https://roshanravan.omg.lol` | **HTTP 404** (`{"errors":["Player not found"]}`) | **Blocked for owner handle** (EA stat sharing likely private or unindexed by GameTools) |
| `https://api.gametools.network/bf6/stats/?playerid=1006523859628&platform=ea` | None | None | **HTTP 500** (`Internal Server Error`) | **Server-side error on numeric ID** |
| `https://api.gametools.network/bf6/player/?name=occulta1337` | None | `https://roshanravan.omg.lol` | **HTTP 200** (`{"results":[]}`) | **No indexed record** |
| `https://www.ea.com/games/battlefield/battlefield-6/player-stats/occulta1337` | Web page | N/A (HTML) | Official EA web page | **Keep direct external link** |
| `https://tracker.gg/bf6/profile/1006523859628/overview` | Web page / Paid API key | Restricted | External tracker website | **Keep direct external link (no paid API keys)** |

---

## 2. Implemented Architecture (`assets/player-stats.mjs`)

- **Zero-secret, opt-in browser requests:** Never auto-fetches external APIs on initial page load (preserving S105 performance and offline behavior).
- **Explicit UI state machine:** `idle`, `loading`, `ready`, `stale`, `unavailable`, `offline` announced via `role="status"`.
- **Caching & rate-limit discipline:** `localStorage` TTL cache (`occulta-player-stats-cache-v1`, 30-minute TTL) + 15-second client cooldown.
- **Working public endpoint integrated:** `GET /bf6/gameevents/` displays active Battlefield 6 Season & Battle Pass schedule when clicked online.
- **Honest player stats handling:** `GET /bf6/stats/` handles HTTP `404`, `429`, `500`, and offline states transparently without ever fabricating player metrics.
- **Offline fallback:** Manual EA Season & Match Snapshot tracker (`occulta-player-snapshots-v1`, schema `occulta.player-snapshots.v1`) lets the owner record verified official EA stats locally offline.

## 3. Owner Action Required to Unlock Live `occulta1337` Stats on GameTools
1. In Battlefield 6 / EA Account privacy settings, verify **"Share Usage Data" / public player stats visibility** is enabled if you want third-party trackers like GameTools to index `occulta1337`.
2. Re-test via the **Check GameTools stats** button under `#battlefield` — no code changes required once GameTools indexes the handle.

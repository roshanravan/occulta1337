# Changelog

## 5.16.1 - Promote ROZE Weapon Builds & FTK Explorer to #1 in Tools & Weapon Lab

- **Top-of-Tools & Weapon Lab placement:** Promoted **ROZE Data-Optimized Weapon Builds & FTK Explorer** (`#roze-explorer`) to the very first card inside `#weapon-intelligence` and placed Weapon Intelligence Lab first in the Tools view (`#weapon-intelligence` before `#utilities`), with `ROZE Builds` first in `#hq-nav-links`, `.hq-jump`, `#quick-nav`, and `#production-shortcuts`.
- **Source attribution & accessibility:** Preserved the `Original Doc (ROZE / Made for Enders)` credit link, provenance pills, `aria-labelledby="roze-explorer-heading"`, keyboard Tab order, `#hq-search` top ranking, and 320px–3440px responsive layout.
- **Offline PWA:** Bumped service worker cache namespace to `occulta-hq-v5.16.1` (107 core assets) while preserving all `localStorage` and IndexedDB data across upgrades.

## 5.16.0 - ROZE Data-Optimized Weapon Builds & FTK Explorer (BF6 MP 2.1.3.0)

- **Provenance-tagged ROZE dataset (`data/roze-builds-2.1.3.0.json`):** Deterministically ingested `docs/research/roze-bf6-2.1.3.0-builds.md` (*ROZE Data-Optimized Weapon Builds, made for Enders*, BF6 MP 2.1.3.0 hotfixes through Dec 8, 2026; upstream `raymdl/BF6-Weapon-Analyzer` commit `2a6aaa7`) via `tools/build_roze_dataset.mjs` — 9 moving-spread range rows, 45 moving-ADS weapons, 54 FTK rows (10–75 m), 55 build cards across ARs/Carbines/SMGs/LMGs/DMRs, and 7 documented variant comparison tables. Preserves third-party licensing caveats and Sym.gg reference-only gates.
- **Interactive Weapon Build & FTK Explorer (`assets/roze-explorer.mjs`):** Added class/search filtering, 0.32° vs 0.22° moving-ADS hitrate table with `+pp` gain deltas, stationary vs. strafing FTK matrix with a live **Strafe % slider** (weighting kill rates by attempts and mean FTK by successful kills), build cards with alt variants & notes, and side-by-side comparison mode with quick presets (`M4A1 vs AK-205`, `M433`, `PP-19 30 vs 20 Fast`, `RPK-74M 30 vs 45`, etc.).
- **AI Concierge integration:** Indexed ROZE 2.1.3.0 builds, moving-spread findings, and comparison tables into `data/occulta-knowledge-index.json` (284 total grounded entries) with patch/simulation caveats while preserving strict refusal gates on general unverified stats & Sym.gg.
- **Offline PWA:** Upgraded service worker cache namespace to `occulta-hq-v5.16.0` (107 core assets) with verified cache migration and localStorage preservation.

## 5.15.0 - CP07 Weapon Lab workbench, CP11 GameTools player stats & CP09/CP12 upgrades

- **CI determinism fix (`6501238`):** Normalized CRLF/LF line endings in `tools/build_knowledge_index.mjs` with cross-platform regression tests, turning GitHub Actions `Quality checks` green (94/94 → expanded to 103/103).
- **CP07 Weapon Intelligence Lab (`assets/weapon-lab.mjs`):** Added normalized multi-weapon manual comparison workbench (up to 4 configs), attachment modifier deltas (RPM/velocity/mag/reload), sustained DPS, projectile travel times, accessible SVG TTK chart, custom JSON sheet export/import, and a live 4-source licensing/patch audit table (`Skhmt/bf6stats`, `bdeland/bf6_guns`, `raymdl/BF6-Weapon-Analyzer`, `Sym.gg`). Prepared unsent outreach drafts in `docs/development/CP07_OUTREACH_DRAFTS.md`. Unverified presets remain strictly gated.
- **CP11 Player Statistics (`assets/player-stats.mjs`):** Documented live GameTools BF6 API feasibility (`docs/development/CP11_PLAYER_API_FEASIBILITY.md`), integrated zero-auth opt-in live BF6 Season status (`GET /bf6/gameevents/`, CORS verified for `roshanravan.omg.lol`), added opt-in `GET /bf6/stats/` lookup with explicit `idle/loading/ready/stale/unavailable/offline` states and 30m TTL cache + cooldown (handling HTTP 404 honestly without fabricating metrics), and built an offline manual EA season snapshot tracker.
- **CP08 Loadouts & CP09 Hardware:** Confirmed non-PII local PC hardware models on the owner's PowerSpec G913 (`SK hynix Platinum P41 2 TB / SHPP41-2000GM`, `AMD Ryzen 9 9900X3D`, `MSI MAG X870E TOMAHAWK WIFI MS-7E59`, `Crucial P3 4 TB CT4000P3SSD8`, `PNY RTX 5080 PCI 196E:1433`), upgraded `assets/gear/ssd.svg` to an M.2 2280 NVMe schematic, and added the exact CP08 missing-captures checklist (`#loadout-missing-checklist` & `docs/development/CP08_MISSING_CAPTURES_CHECKLIST.md`).
- **CP12 Accessibility & Standalone PWA:** Added CDP Accessibility Tree speech-name/landmark/live-region audit (`tests/browser/a11y-speech-tree.spec.mjs`) and upgraded `tests/browser/standalone-restart.mjs` to auto-resolve local Chromium, clean temp profiles, and verify offline AI Concierge operation after cold app-mode restart.
- **Offline cache:** Upgraded service worker cache namespace to `occulta-hq-v5.15.0` (105 core assets) while retiring older `occulta-hq-*` caches and preserving all local user data.

## 5.14.0 - Grounded AI Concierge, Discord Bridge contract & UX/a11y polish

- **OCCULTA AI Concierge (offline-first):** Added a dark tactical-orange floating assistant drawer (`assets/concierge-widget.mjs`) backed by a build-time grounded knowledge index (`data/occulta-knowledge-index.json`, 221 repo entries via `tools/build_knowledge_index.mjs`) and pure retrieval/guardrail engine (`assets/concierge-rag.mjs`).
- **Citations & explicit refusals:** Every answer cites repo files and jump links; unverified weapon numerical stats (preserving Sym.gg reference-only rules), blocked BF6 Player API queries (CP11 HTTP 404), conflicting vehicle seat counts (CP03), raw private archives, and unlicensed hardware photos trigger explicit refusal guardrails.
- **Adapter & Discord Bridge (disabled by default):** Added `assets/concierge-adapter.mjs` (offline local RAG default, optional Cloudflare Worker proxy + Turnstile + client rate-limiting hooks, local-only Discord draft copy), `docs/discord-bridge.md`, `tools/discord-bridge/schema.json`, `tools/discord-bridge/worker.mjs` (Ed25519 signature check + channel allowlist + kill switch), and `wrangler.toml.example`. Zero secrets in Git or frontend.
- **UX, a11y & PWA polish:** Added non-intrusive PWA update-ready toast (`#pwa-update-toast`), keyboard focus trapping and return-focus restoration for `#gear-viewer` and `#occulta-ai-drawer`, improved `#hq-search` exact-match ranking, and hardened Windows Playwright test teardown (`tests/browser/serve.py` and `tests/browser/run_local.py`).
- **Offline cache:** Upgraded service worker cache namespace to `occulta-hq-v5.14.0` (103 core assets) while retiring older `occulta-hq-*` caches and preserving all local user data and unrelated caches.

## 5.13.8 - Offline file recovery

Use Check offline files in the footer to count stored public files and restore missing ones while connected. The check reports current availability. Browser storage can change after the check.

## 5.13.7 - Gallery loading

Hidden galleries now defer thumbnail requests until needed. The offline collection still includes all 41 public screenshots.

## 5.13.6 - Map note save feedback

Map notes now show whether edits were saved. If browser storage fails, copy the draft or export notes before leaving. An import that cannot save a note leaves its existing draft intact.

## 5.13.5 - Accessible links and leaner offline storage

Content and footer links now have underlines. The FPS comparison has a named group. Filtered page addresses use the installed offline page without storing separate copies for each query.

## 5.13.4 - Map screenshot controls

The map viewer shows the zoom percentage and names both zoom buttons. Tab to the screenshot to pan with arrow keys. Reset zoom returns to the top left.

## 5.13.3 - Search accessibility

Headquarters search announces the result count separately from the links. Keyboard users can browse matches without hearing the entire list on each edit.

## 5.13.2 - Keyboard navigation and reading settings

The font scale slider now announces its name and percentage. Skip to content moves focus to the main region. Keyboard focus is more visible on expandable sections, and leaving the mobile navigation closes its menu.

## 5.13.1 - Gear

Added the TYPE S AD1 Plus 4-in-1 Electric Air Duster with a local illustration, offline enlargement and a link to the manufacturer gallery.

## 5.13.0 - Personal Battlefield 6 loadouts

The [loadout archive](https://roshanravan.omg.lol/occulta1337/?view=profile#loadouts) now opens with 8 class slots and 33 weapon screens photographed on December 20, 2026. Browse 41 cropped WebP images, save favorites on this device and compare two captures. Class filters include matching primary and sidearm variants. Select a thumbnail to enlarge it or expand its equipment and stats.

The archive preserves 14 readable attachment labels, 205 displayed stat values and 29 badge levels. Two blurred weapon titles remain tentative. The Equip and Equipped labels describe the photographed screen only. Unreadable fields and incomplete attachments remain unknown. These observations do not supply Weapon Lab presets.

Earlier ELR-40 and PW5A3 reports remain separate. Private imports remain local and temporary. Allow the new offline cache to finish installing online before disconnecting. The 41 images add about 7 MB. The worker refreshes focused pages online so a cached older profile cannot hide the new archive. Close older tabs and reopen the profile after installation.

## 5.12.1 - Focused navigation and keyboard search

Community links now open Strategies and Gaming Slang from the profile view. Use Down and Up to browse search results, Enter to open a match and Escape to clear. Search stays in the current view when the destination is visible.

## 5.12.0 - Configuration timeline

Open the archive timeline to review historical setups by capture day. Search, class and favorite filters narrow the list. Select a setup to open its configuration. Undated records stay separate, and historical mastery does not imply current equipment. No dates or progression values have been inferred.

## 5.11.0 - Loadout screenshot gallery

Browse matched local screenshots, filter to photographed records or favorites, use arrow keys to browse and jump back to a configuration. See matched images alongside comparison fields. Gallery code works offline. Private files remain temporary and must be selected again after reload. Public images appear only for reviewed archive entries with local media. This release adds no new personal records or photographs.

## 5.10.0 - Private loadouts, PC performance and Legendary Misfits

- **Personal Loadouts.** Open a compatible JSON archive and match local images by filename. Filter, search, favorite and compare observations. The viewer distinguishes incomplete attachments and tentative identities. It does not extract data from photos. Clear the session or reload to release the imported files. The historical archive remains separate.
- **Privacy.** Private controls stay out of global search. File type checks, cleanup of temporary image URLs and cancellation of pending reads protect cleared sessions. Only synthetic fixtures are used in tests.
- **PC Gaming and Gear.** The optimization guide covers CPU and GPU limits, input, displays and frame pacing. Frame analysis rejects invalid samples. Rapid keyboard reopening keeps the correct enlarged image. All 23 visuals work offline, including one public-domain reference photo and 22 labeled illustrations.
- **Legendary Misfits.** Explore the founding story, rules and expressions. Search the expressions or copy one with a manual fallback. Prepare permission-based profile, achievement or gallery drafts locally. Drafts are not submitted automatically. The FAQ links to recruitment again. Invite availability has not been independently verified.
- **Fieldcraft.** Vehicle guidance now flags conflicting capacity evidence without asserting a seat count. Research proposals remain outside gameplay guidance. Numerical weapon presets remain disabled pending rights and independent patch verification.
- **Offline upgrade.** The v5.10.0 worker reloads core resources during installation, including the two new modules. Close older site tabs and reopen online once before going offline. Existing local storage and backup formats are unchanged. Use the same browser profile and site origin. Private imports are intentionally temporary.

### Verification and limitations

Integration passed 85 Node and 70 browser tests. Release testing adds native Chromium worker replacement, including a separate cache sentinel, synthetic saved records and offline reload. See [Actions](https://github.com/roshanravan/occulta1337/actions) for the exact commit results and live smoke check. Browser storage can still be cleared by users or browser policies. The site does not synchronize backups across devices. Clipboard contents remain under operating system control. Additional photographs, community material and weapon data require evidence and permission.

## 5.9.0 — Equipment gallery and historical loadouts

All 23 equipment cards now use local media with enlargement, source attribution and offline support. The Xbox One reference photo is public domain. The other 22 visuals are labeled illustrations. Compare two archived configurations, save favorites and view previously reported mastery separately from live stats.

## 5.8.0 — Map practice

Filter the 20-map catalog by vehicle references and documented combat-zone modes. Open related Fieldcraft drills from each map. Added season sources for seven maps and corrected three missing season assignments.

## 5.7.1 — Vehicle practice

Two new Fieldcraft cards cover tank and IFV seat selection and helicopter roles. Each links to a related decision drill.

## 5.7.0 — Battlefield Fieldcraft

Eight sourced cards connect the academy, six strategy drills and match journal. Filter by class, topic and difficulty, open a daily tip, or transfer offline favorites. Dictionary totals now include GTFO.

## 5.6.1 — Academy practice

Filter quiz questions by topic, see explanations and review mistakes after a set. Practice spotting scoreboard fixation and record decisions in the journal.

## 5.6.0 — My Strategies

Practice six Battlefield 6 flag decisions with a compass diagram, solo or squad prompts, difficulty filters and local review progress. Compare eight play styles and continue into training or the journal. Includes offline drills.

## 5.5.0 — Training and journal

Added training examples, eight read-only sample reviews, map suggestions, optional stats, goal tracking, searchable history, validated backup imports and filtered print and text reports. Existing entries stay in place.

## 5.2.0 — Personal archive navigation

Restored class illustrations, added combined class and text filtering, configuration counts and expandable multiple builds. Quality, browser and live deployment checks passed at d61843741b8ddc5b04ee6824da62cbeba71272b9. Core infrastructure and scoped v5.1 UI release gates are satisfied. Personal screenshots, external media and independent API research remain separate dependencies.


## 5.1.5 — UI consolidation

Dashboard density, eight calculator icons and result panels, primary navigation, gallery grid/list preference, searchable gameplay manual, consistent section styling, landscape navigation and wide-screen layout. Added landscape and ultrawide regression coverage. Final automated quality, browser and live deployment checks passed at 7eed3f346589070e9489221b22392b3d252eb84c. Planned v5.1 UI functionality is closed. Player API research is a separate workstream and does not gate UI completion. External image delivery and physical-device accessibility audit remain outstanding.


## 5.0.0 — Production Edition

Promote the verified v4.9.2 baseline. Quality and browser checks passed at f04b7ec34e167cfbf0434199609f733df28eb0e1; version-aware live verification passed at d572eb69a090233cfbf564b689588e3c454466e5. Core PC tools, slang, strategies, maps, loadout architecture, appearance and offline features are available. External image delivery, verified weapon data, personal screenshots and physical-device accessibility review remain deferred. v5-specific verification pending.


## 4.9.1 — Production release candidate

Expanded production audit passed quality and browser workflows at e88ef6de2afc9fe4dd0b1ebdc5d9b0cc0cea9df2. Version promoted to release candidate. Final live verification and candidate-specific checks pending. External content dependencies remain deferred.


## 4.8.4 — Offline consistency

Synchronize page and cache versions; restrict fallback reads to the current cache and avoid caching cross-origin redirects. Added project-subpath offline loadout regression test. Latest verification pending.


## 4.8.3 — Search and appearance integration

Global search supports multiple terms, ranked headings and direct tool destinations. Visual theme selection is available in the appearance view. Previous 4.8.2 dynamic loadout integration passed both automated workflows; latest checks pending.


## 4.8.1 — Personal loadout data foundation

Added downloadable structured class archive with attachment, screenshot, capture date and displayed statistics fields. Historical records preserved; unknown fields remain empty or null. Existing HTML cards are still static and must be synchronized until a dynamic renderer is implemented. Offline cache updated. Latest verification pending.


## 4.7.0 — Equipment gallery usability

Added equipment search, category visibility, result count, reset and modal viewing of successfully loaded reference photos. Existing illustration fallbacks retained. External image delivery and rights remain unresolved; no new photographs claimed. Browser test added; deployment pending verification.


## 4.6.4 — Community recruitment consolidation

Added expandable community FAQ covering eligibility, fair play and Discord recruitment. Added browser regression coverage. Member profiles, screenshots and live Discord integration remain deferred. Latest deployment verification pending.


## 4.6.3 — Training and appearance navigation

- Persistent top navigation UI Settings link.
- Structured match review with local save and export.
- Interactive four-sector game HUD direction exercise with score and reset.
- Browser regression coverage added; latest results and deployment pending.


## 4.6.1 — Integrated website update

Published to the Pages source branch: appearance customization, PC performance workbench, profile and benchmark backups, timing reference, 172-entry dictionary with persistent filter preferences, map catalog and identity-only game encyclopedia. Latest browser and live deployment verification pending. External numerical data, current map imagery, personal configurations and community content remain open. This is a website update, not a GitHub Release tag.


## 4.0.0 — Core web production milestone

Verified on revision 0ae381b8d9def11383664db8906b62fc5eef6faa: 26 regression tests, four local browser smoke tests and one live deployment smoke test passed. Core browser website is released for ordinary use. PWA installation and manual visual review remain unverified. Advanced weapon data, independent pages, additional tools and product photographs remain open roadmap items. This is a documented web milestone, not a GitHub release tag.


## 3.6.0-rc.1 — release candidate preparation

- PC-first command center and focused tools, slang, strategies and profile views.
- Shared 172-entry dictionary, training quiz and callout generator.
- Mathematical calculators, frame analysis, benchmark history and PC optimization guide.
- Personal loadout archive, gameplay doctrines and Legendary Misfits headquarters.
- Scoped service worker and web app manifest.
- Chromium desktop, mobile and offline smoke tests passed on local test server (run 49883457023).
- Regression suite expanded to 26 tests; see production checklist for current gate status.

Not a final production release. Live deployment and installation checks remain required. Third-party weapon data, hardware photographs and independent HTML pages remain incomplete.

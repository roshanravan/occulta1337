## v5.16.0 — ROZE Data-Optimized Weapon Builds & FTK Explorer (BF6 MP 2.1.3.0)

Released on `main` (2026-12-29). Baseline progress remains **78 of 112 complete (69.64%)**, 30 active, 4 pending across all 185 approved items and 12 checkpoints (CP13 tracked separately under `cp13Extension`).

- **CP07 (`S58–S61, S68, S70` active — community sim reference added):** Ingested `docs/research/roze-bf6-2.1.3.0-builds.md` into `data/roze-builds-2.1.3.0.json` via `tools/build_roze_dataset.mjs` (55 builds, 54 FTK rows, 45 moving-ADS hitrate rows, 7 comparison tables) and shipped `assets/roze-explorer.mjs` inside `#weapon-intelligence` with live Strafe % slider (attempt-weighted kill rate, kill-weighted mean FTK), moving-ADS delta highlighting, and side-by-side comparison mode. Third-party licensing caveats (`raymdl/BF6-Weapon-Analyzer` unlicensed upstream) and Sym.gg reference-only gates remain explicitly intact.
- **CP13 AI Concierge:** Rebuilt `data/occulta-knowledge-index.json` (284 entries) so offline AI Concierge cites ROZE 2.1.3.0 builds, moving spread, and FTK comparisons with patch/sim caveats while preserving strict refusal guardrails.
- **Cache migration:** Upgraded to `occulta-hq-v5.16.0` (107 core assets), preserving all localStorage/IndexedDB records and unrelated caches.

## v5.15.0 — CP07 Weapon Lab workbench, CP11 GameTools architecture, CP08/CP09 updates & CP12 AX-tree/PWA verification

Released on `main` (2026-12-27) following the `6501238` cross-platform CRLF CI fix (`Quality checks`, `Browser quality checks`, and `pages build and deployment` all verified green). Baseline progress: **78 of 112 complete (69.64%)**, 30 active, 4 pending across all 185 approved items and 12 checkpoints. CP13 AI & Discord extension remains tracked separately under `cp13Extension`.

- **CP07 (`S62–S67, S69` complete; `S58–S61, S68, S70` active):** Delivered `assets/weapon-lab.mjs` (manual multi-weapon comparison, attachment deltas, sustained DPS, projectile travel, accessible SVG TTK chart, JSON sheet backup, 4-source audit) and unsent correspondence drafts (`docs/development/CP07_OUTREACH_DRAFTS.md`). Zero unverified weapon presets shipped.
- **CP11 (`S95, S97–S99` complete; `S93, S94, S96` active):** Delivered `assets/player-stats.mjs` and `docs/development/CP11_PLAYER_API_FEASIBILITY.md`. Verified GameTools `/bf6/gameevents/` live (HTTP 200, CORS `https://roshanravan.omg.lol`) and `/bf6/stats/?name=occulta1337` returning HTTP 404; integrated opt-in checks with 30m TTL cache, cooldown, explicit states, and offline manual EA snapshot fallback.
- **CP08 (`S76, S77` active) & CP09 (`S84` active):** Confirmed zero new raw local loadout files and added exact 6-item missing-captures checklist (`CP08_MISSING_CAPTURES_CHECKLIST.md` + `#loadout-missing-checklist`). Resolved `2 TB internal SSD` → `SK hynix Platinum P41 2 TB (SHPP41-2000GM)` via non-PII local WMI, upgraded `assets/gear/ssd.svg`, and confirmed `9900X3D`, `MS-7E59`, `CT4000P3SSD8`, and PNY PCI `196E:1433`.
- **CP12 (`S104, S106` active):** Added CDP Accessibility Tree speech-name audit (`a11y-speech-tree.spec.mjs`) and verified cold-start standalone app-mode PWA restart (105/105 files, offline AI Concierge, 41/41 screenshots). Manual audible Narrator listening and OS shortcut launch remain honestly open.

## v5.14.0 — Grounded AI Concierge, Discord Bridge contract, UX/a11y polish & Windows runner hardening

Released directly on `main` (2026-12-27). Baseline progress: **67 of 112 complete (59.82%)**, 23 active, 22 pending across all 185 approved items and 12 checkpoints (`S101` UI consistency and `S108` full regression verified). CP13 AI & Discord extension tracked separately (`AI-03` local knowledge retrieval and `AI-04` offline-first website concierge implemented; `AI-02`/`AI-05`/`AI-06`/`AI-07` contract & disabled-by-default Worker stub ready pending owner review in `docs/ANTIGRAVITY_IMPROVEMENTS_FOR_REVIEW.md`).

- **Automated verification:** 94/94 Node tests passed (`node --test tests/*.test.mjs`); 96/96 executed Playwright Chromium tests passed (1 opt-in live smoke skipped, 0 failed) via hardened `python tests/browser/run_local.py`.
- **Cache migration:** Unique `occulta-hq-v5.14.0` namespace verified for both synthetic `v5.9.0 → v5.14.0` and native persistent Chromium `v5.13.8 → v5.14.0` upgrades without losing localStorage data or unrelated caches.
- **Guardrails intact:** Zero private files/PII committed, zero fabricated weapon stats, zero unlicensed stock hardware photos, zero secrets/tokens, `GTFO` preserved, canonical URL `https://roshanravan.omg.lol/occulta1337/`.

## CP12 S106 offline recovery v5.13.8

Added offline inventory and restoration in the footer. 65 complete (58.04%), 23 active, 24 pending. Next on codex/s104-accessibility. S106 reproduce the failing proxy restart with a controlled network error and trace cache removal. Verify OS-installed launch on an isolated device before closing S106.

Production main at 55c61a0ffa8cc5665000ace10925be88a5c26382.

- Local Chromium passed both cache migrations, seven cold routes and partial recovery with private draft preservation. Four production checks passed.
- The optional tests/browser/standalone-restart.mjs explicitly registered the worker and stopped its local server. Full Chromium app mode retained 99 of 99 and decoded all 41 screenshots after relaunch. This does not install an OS shortcut.
- 88 Node passed (52023803384), 94 browser passed and 1 skipped (52023803397), live smoke passed (52023803470).
- Pages 52023801965 verified at 390px on custom domain and 1440px via redirect. Both showed 99 files, detected 98 after removing one screenshot from disposable storage, restored 99 and decoded all 41 offline.

In separate local proxy-failure runs cache entries disappeared after restart. Some runs showed a modified worker and an AdGuard cache. Cause unconfirmed. Offline mode and server shutdown controls passed. No browser protections were changed.

## CP12 S105 performance v5.13.7

Eliminated duplicate page cache entries per view query. Measured initial page loading and set lazy loading before assigning gallery URLs to prevent hidden requests. 65 complete (58.04%), 23 active, 24 pending. Next on codex/s104-accessibility. S106 check standalone launch and offline navigation in an isolated installed-app profile. Keep actual screen reader speech verification open under S104.

Production main at a10f52563cbbe2ff8ae4104a51febb899c5e0bb6.

- With service workers blocked to isolate page traffic, Appearance to Tools requested 41 hidden screenshots before and 0 after on both 390px and 1440px. Visible thumbnails decoded on Profile. Offline worker prefetch remains intentional.
- 5 targeted Chromium tests passed, including decoding all 41 offline captures, private import cleanup and native upgrade. 4 production checks passed.
- 88 Node passed (52021804366), 93 browser passed and 1 skipped (52021804415), smoke passed (52021804346).
- Pages 52021803062 verified at 390px on custom domain and 1440px via redirect.

## CP12 S107 persistence v5.13.6

Added map note read and write warnings and protected existing drafts on failed imports. Verified CP12 persistence and backup regressions. 64 complete (57.14%), 24 active, 24 pending. Next on codex/s104-accessibility. S105 trace image requests across Appearance to Tools with a fresh context and worker blocked. Cold Tools alone loaded zero hidden captures at 390px and 1440px. A multi-view run showed 41 loaded hidden captures, which may reflect prior navigation. Verify request initiators before changing lazy loading.

Production main at 2800b05928983fe385581dc6c7c95a2b2072d88c.

- 4 targeted Chromium and 4 production tests passed. Simulated storage quota errors preserved the last saved note and the unsaved draft through failed import. Recovery persisted across reload.
- 88 Node passed (52021266898), 91 browser passed and 1 skipped (52021266884), live smoke passed (52021266895).
- Pages 52021266018 verified synthetic blocked writes and recovery at 390px on custom domain and 1440px via GitHub redirect.
- Persistence coverage includes journal restore, private import isolation, map backup, preferences, PC profiles, strategy, Fieldcraft, benchmark, Academy and native worker migration.

## CP12 S104–S106 v5.13.5

Underlined links and labeled the FPS comparison. Query routes share offline HTML. 63 complete, 24 active, 25 pending. Next on codex/s104-accessibility. Handle unavailable local storage for map notes and verify draft recovery and import validation.

Production main at ba6acdfb6c7fdddf4e4b8d95be8f8a3d3c5245fa.

- Seven Chromium axe-core 4.10.3 scans after fixes, no violations reported for wcag2a, wcag2aa and wcag21aa tags. Manual speech check outstanding.
- 3 targeted browser checks, 4 production checks and fresh-tab offline test passed locally.
- 88 Node passed (52020800615), 89 browser passed and 1 skipped (52020800624), smoke passed (52020800673).
- Pages 52020799725 verified at 390px on custom domain and 1440px via redirect. Both reported zero Chromium installability errors and loaded Appearance offline.

## CP12 S104 map accessibility v5.13.4

Added named map zoom controls, a live percentage and keyboard panning with reset. Local viewer test used a fixture. Speech verification remains open. 63 complete, 22 active, 27 pending. Next step on codex/s104-accessibility. Check screen reader speech for search and review keyboard focus and contrast outside search.

Production main at 3d1bf5f87f2a0ba50353b2e3ef5ffd595623b2d2.

- 3 local Chromium tests and 4 production checks passed
- 88 Node passed (52019240311)
- 88 browser passed, 1 skipped (52019240276)
- Live smoke passed (52019240281)
- Pages 52019238181 verified map zoom, keyboard pan, reset and focus return on custom domain at 390px and GitHub redirect at 1440px

## CP12 S104 search accessibility v5.13.3

Separated headquarters search count announcements from result links. Tested search keyboard navigation and computed text and focus colors across six themes. 63 complete, 22 active, 27 pending. Next step on codex/s104-accessibility. Check screen reader speech for search and review keyboard focus and contrast outside search.

Production main at 0ec922d35a717d204059d4f315a53ac7e8b8284f.

- 4 local Chromium tests and 4 production checks passed
- 88 Node passed (52018484668)
- 87 browser passed, 1 skipped (52018484642)
- Live smoke passed (52018484702)
- Pages 52018483207 verified search count, ArrowDown and Escape on custom domain at 390px and GitHub redirect at 1440px

## CP12 S104 accessibility update for v5.13.2

Fixed skip-link focus, mobile menu keyboard dismissal and font scale labeling with persistent percentage feedback. 63 completed (56.25%), 22 in progress, 27 pending. Production main at db6b3fccd041a40b80e75e72736046823b2ffb01. Next step on codex/s104-accessibility. Check keyboard focus order and contrast across themes, then review screen reader announcements.

- 5 targeted browser checks including native v5.13.1 migration
- 5 targeted Node checks
- 88 Node passed (52017666197)
- 86 browser passed, 1 skipped (52017666183)
- Live smoke passed (52017666120)
- Pages 52017665077 verified on custom domain at 390px and GitHub redirect at 1440px for slider, persistence and skip link

## v5.13.0 deployed and verified

[Release evidence](RELEASE_5_13.md) supersedes the earlier candidate notes. Production e1b32ef. S73 complete for this supplied set including explicit unknowns. S76 and S77 remain open. CP08 has 6 complete and 2 active sessions. Overall 63 of 112 complete (56.25%), 21 active and 28 pending. All 12 checkpoints and the approved scope of 185 items remain. No additional source, third-party permission or live equipment state is implied.

## v5.13.0 / CP08

Owner authorization covers verified gameplay observations and screened photos. The 41 source files matched one-to-one and decoded. Public artifacts are 41 cropped and masked WebPs and a gameplay-only projection. Original names, metadata, extraction notes and raw inputs are excluded. Local source checks and 8 targeted Node cases passed. Targeted browser checks passed for offline media, mobile comparison, filtering, navigation, migration, the earlier archive and private cleanup. Use Actions for exact commit gates.

Previous production da4f234. If a rollback is needed, revert the release commit on a new branch, verify cache migration and smoke checks and push normally. Preserve stored preferences. Do not publish additional private material.

## Quick wins through v5.12.1

Production da4f23489ff8418aed6dd28019cd4ec3bbd9c6c8 and both public URLs verified. [Release evidence](QUICK_WIN_RELEASES.md) supersedes older next actions. S100, S102, S103 and S109 complete for this audit. S110 and S111 active. 62 complete, 22 active, 28 pending of 112 (55.4% by session). Preserve 185 approved items and 12 checkpoints. The v6 release remains open.

Next on included allowance confirmation, verify any supplied owner extraction and ZIP against original photos before preparing screened derivatives. If unavailable, audit keyboard focus and accessible names in S104 across all focused views. Defer unresolved S84 permissions.

## v5.12.1 focused navigation

S109 verified both entry URLs at 390 and 1440 pixels on the v5.11.0 and v5.12.0 deployments. Pages 50937845532 served ac4488c6cce67c3c020b92c14b28c06228d80c71. Production passed 85 Node, 74 browser and one live smoke check. Both public routes passed the offline timeline, local import, enlargement and clearing checks. Retest on future releases.

S100 audit found two profile links leading to hidden sections. The fix opens the correct focused views. Search now supports arrow navigation, Enter and Escape, preserving a visible destination in the current view. Six targeted browser cases passed. The first link checker looked only for static IDs. Practice links are now checked against the drill selector and the board, with actual interactions tested separately. Pending live verification.

## Configuration timeline / v5.12.0

Gallery v5.11.0 deployed as fec2a3c6554c64ae04d9e1197e0f50c63c8ff122 (Pages 50937444951, smoke 50937446914). Both public routes passed in Chromium at 390 and 1440 px including offline synthetic gallery viewing and clearing. Candidate actions passed 85 Node and 73 browser checks.

S76 now groups archive entries by valid ISO day with undated reports last. Date checks passed for 8 inputs. Four targeted Chromium tests passed including filters, focus, date ordering, responsive presentation, comparison, v5.9.0 cache handlers and native migration from v5.11.0. Retain S76 in progress because personal history is still incomplete. Roll back by reverting the timeline commit, testing and pushing normally. Keep existing storage intact.

## v5.11.0 gallery candidate

The shared gallery follows archive filters and favorites. Comparisons preserve selected photographs across filtering. Private screenshots use temporary object URLs and stay outside global search. Six private Node tests and six targeted browser cases passed after scoping a duplicate test selector to the private viewer. Tested synthetic photos on mobile, desktop and offline. Native v5.10.0 migration and v5.9.0 handler checks passed. Release baseline dca9310. Preserve original data and revert application changes in a new commit if required.

CP08 remains 5 complete and 3 active. Two prior historical configurations retained. No additional observations or images were available. S73, S76 and S77 remain open. No change to the 185 items, 112 sessions, 12 checkpoints or v6 target.

## v5.10.0 production verified on December 21, 2026

[Published release](https://github.com/roshanravan/occulta1337/releases/tag/v5.10.0) and main point to `dca93105d62ae7590fb1c4fbc1b84ef734f5756f`. Pages, live smoke, both routes and native migration passed. See [production evidence](RELEASE_5_10.md). Stop here. The 185 requirements and 112 sessions are unchanged, with 58 complete (51.8%), 20 active and 34 pending. Future work starts with S84 only on a new instruction. Earlier gates below are historical.

## v5.10.0 release acceptance

Owner authorized the release from b347901. The initial sentinel also disappeared on unchanged v5.9.0. A persistent Chromium profile with a controlled reload before seeding and all old clients closed for activation passed the native upgrade on both loopback hostnames. The server-off check passed. The targeted browser regression passed with all 11 synthetic storage keys and an unrelated cache intact. The cause of the initial environment reset is unconfirmed. No storage-clearing workaround was added.

The final gate is the exact release commit in Actions, followed by Pages, both live routes, a seeded profile upgrade and the opt-in smoke test. See the GitHub release for the live results. Earlier hold and handover entries are historical. Session totals remain 58 complete, 20 in progress and 34 pending across 112 sessions, 185 requirements and 12 checkpoints.

## Historical v5.10.0 release hold

Local branch `codex/release-v5.10.0` from b347901aaef76874ca83478f2a1c15d0a04685d3. Production remains v5.9.0 at 8b140945a35b15f96208a8bb372b1756b86a5c35. Both public routes returned 5.9.0 before testing. No release or tag. Session counts unchanged (58 complete, 20 active, 34 pending).

The candidate passed 85 Node and 70 browser checks before versioning. The targeted handler migration and offline test passed with the release cache ID. Native Chromium replacement failed the unrelated cache sentinel check. Cache names included both application versions and adguard-sw-cache-state. Cause unknown. No permission to treat this as a pass. The synthetic harness is local in node_modules/release510.mjs. The isolated profile was seeded with synthetic records only. Approval review reached its usage limit before the old-version control ran.

Next run the same native sentinel check with v5.9.0 at both stages in an isolated profile. Compare with a clean Chromium environment and repeat native replacement after closing all old clients. Check all storage fixtures and unrelated caches. Resolve any failure before completing release notes, full exact-commit acceptance, deployment, live migration and smoke tests. Preserve main. No rollback needed.

## Integration candidate • December 21, 2026

Branch `codex/integration-cp03-08-09-10` starts at fa64a66a08ad8a234af94f27e6ca9f65d0f3a80b. Implementation `230e4069d17e953561118dcb4eb17b4faf9ee8de`. Main 8b14094 and recovery de1a587 were ancestors by 27 and 26 commits respectively. No cherry-picks, merge into main, tag, release version change or deployment. Earlier checkpoint notes below are historical.

- Reused the handover reports and d3ea29c evidence. Quality 50867620908 passed 85 tests. Browser 50867620981 had 64 passes, one FAQ failure and an opt-in skip. The missing question and exact invite link were restored without changing the original test. Both recruitment paths were checked without contacting Discord.
- First candidate fabbb00 passed 85/85 Node checks (50883220982). Browser 50883221029 passed 69, skipped production smoke and exposed one Gear race. A queued close event could clear a newly reopened image. Guarded cleanup and added same-task reopen coverage. Both targeted Gear Chromium cases passed locally including offline viewing. Final checks are attached to the corrected branch head in Actions.
- Local acceptance passed 25 focused Node cases and 12 distinct Chromium cases. These include the original FAQ, existing HQ spec, five integration cases and five existing PC/search/benchmark cases. Used the Windows explicit server teardown runner. No production smoke or real archive was used.
- CP08 tested synthetic content only. Checked GET and POST requests for the test marker, console, page errors, web storage, IndexedDB, CacheStorage, URL, clear/reload, object URLs, delayed file reads and exclusion from global search. No owner data in tests or repository. Draft clipboard tests used simulated success and denial. Clearing the page cannot erase a user's OS clipboard.
- CP09 and CP10 checked 320, 390, 768, 1440 and 3440 pixel widths. Source links checked as page targets. No promise about third-party availability. No independent hardware measurement.
- Direct two-worker replacement was inconsistent in local Chromium. The old cache sometimes disappeared before candidate registration. The deterministic fixture runs both install and activate handlers with real CacheStorage and verifies unrelated cache retention. The reconstructed baseline matched the main worker. A separately installed test worker demonstrated offline navigation and preservation of journal entries and favorites. This does not establish a production upgrade. Use a distinct release cache only after authorization.
- Full candidate CI evidence is attached to the branch head via [Quality](https://github.com/roshanravan/occulta1337/actions/workflows/quality.yml?query=branch%3Acodex%2Fintegration-cp03-08-09-10) and [Browser](https://github.com/roshanravan/occulta1337/actions/workflows/browser.yml?query=branch%3Acodex%2Fintegration-cp03-08-09-10). Require both green before release review. The live smoke remains opt-in.

| Checkpoint | Complete | In progress | Pending | Total |
|---|---:|---:|---:|---:|
| CP01 | 1 | 0 | 0 | 1 |
| CP02 | 7 | 0 | 0 | 7 |
| CP03 | 4 | 8 | 0 | 12 |
| CP04 | 18 | 0 | 0 | 18 |
| CP05 | 12 | 0 | 0 | 12 |
| CP06 | 2 | 3 | 2 | 7 |
| CP07 | 0 | 2 | 11 | 13 |
| CP08 | 5 | 3 | 0 | 8 |
| CP09 | 6 | 1 | 1 | 8 |
| CP10 | 3 | 3 | 0 | 6 |
| CP11 | 0 | 0 | 7 | 7 |
| CP12 | 0 | 0 | 13 | 13 |
| **Total** | **58** | **20** | **34** | **112** |

Await explicit owner authorization. Before release verify the candidate CI and ref ancestry, review public content and invitation status, then separately plan the version, cache ID and changelog. Keep private archives and CP03 proposals unpublished.

## Historical checkpoint • CP09.2 • 2026-12-20

Production main `8b140945a35b15f96208a8bb372b1756b86a5c35` (5.9.0). Recovery branch `codex/strategy-first`. Hardware photography is the priority. The UI and offline gallery are deployed. Photography remains partial.

- `1074dd8` • 5.8.0 map season evidence, vehicle and named zone filters, practice links. Five Node tests and five targeted Chromium cases passed. Both public entry routes passed responsive filtering and navigation. GitHub quality, browser, live and Pages succeeded. Map coverage limits are in ../map-coverage-audit.md.
- `abd9770` • stable loadout IDs, historical mastery labels, two-setup comparison and favorites. Five local browser tests and four integrity checks passed. No attachments or current statistics inferred.
- `8b14094` • 23 Gear cards, one public-domain photo and 22 original illustrations, totaling 184,538 bytes. See GEAR_MEDIA.md and GEAR_AUDIT.json for original sources, licensing and missing identification. No third-party photo with ambiguous rights was cached. The owner’s equipment list and independent Gear layout remain intact.
- Five local media and integrity checks and five local Chromium checks passed, including all 23 assets offline, keyboard enlargement and grid/list layouts at 320, 390, 768, 1440 and 3440 pixels. Both https://roshanravan.github.io/occulta1337/ and https://roshanravan.omg.lol/occulta1337/ returned 5.9.0. Six targeted production tests passed across both entry routes, including offline Gear and loadout comparison. Offline checks use the installed origin after redirection. GitHub quality 50659813847, browser 50659813841, live smoke 50659813811 and Pages 50659813118 passed.
- S11–S15 community observations lack reproducible build information. S58 still lacks an independent patch match and explicit reuse terms. No numerical publication. The default Windows runner shutdown issue remains mitigated by tests/browser/run_local.py. Quota telemetry was unavailable.

Next action • S84: review exact-model, reuse-cleared photography against GEAR_AUDIT.json, starting with the G913 and Kraken V4. Keep the local illustrations when evidence is missing. Continue S13–S15 source verification while awaiting rights. Do not begin another major milestone before the gallery priority is resolved.

## Previous checkpoint • CP04.2 • 2026-12-20

Production main `5fbb2e040188db83e05f7e62814bf2fa3a80ce5e` (5.7.1). Development branch `codex/strategy-first`. Merge 550705c includes GTFO cb8126c and Gear a73734d. Integration 77ec5d6 added eight Fieldcraft cards, academy links, six practice destinations, search, filters, daily rotation, random selection, offline favorites and validated backup transfer. The visible and tested dictionary count is 173. Vehicle follow-up 5fbb2e0 added two cards. S49–S50 complete. Broader community research remains open.

- 5.7.0 passed four targeted dictionary checks, Fieldcraft data integrity, seven local Chromium tests and all four release workflows. Keyboard focus, related links, responsive widths 320–3440, favorites round trip, invalid backup rejection, Gear and GTFO included.
- Five of six initial live cases passed. The sixth attempted offline navigation to the redirecting github.io address after installation on roshanravan.omg.lol. Confirmed the installed worker and cached index on the canonical host. ca2b09b tests the actual installed origin. Both targeted offline retests passed. First entry via the redirect needs network access. Use the canonical site for offline reopening.
- 5.7.1 passed data integrity and two targeted local Chromium tests including every card and offline navigation. Both public URLs returned HTTP 200, 5.7.1 and ten cards. Live Chromium verified all three vehicle matches and the helicopter practice link. Pages 50646194982, quality 50646196347, browser 50646196269 and smoke 50646196231 passed.
- Weapon research evidence at ca2b09b. S58 blocked on independent same-build data and permission. No imported statistics or bulk extraction. Browser checks used the explicit server teardown runner. No reliable allowance telemetry was available.

Next action • S11–S12: obtain dated, build-specific observations of Support revive controls and IFV deployment eligibility. Compare with the EA guides before adding claims. If inaccessible, continue S13–S15 creator and Steam research. Keep S58 numerical integration disabled.

## Previous checkpoint • CP07.1 • 2026-12-19

Development branch `codex/strategy-first`. Production main `a73734d` includes release `4e4499f` and a concurrent Gear layout change preserved by fast-forward. The first academy Pages run was cancelled. Superseding Pages 50548722910, browser 50548724051 and quality 50548724102 passed. Academy live smoke 50548695528 and browser 50548695523 passed. Both public strategy URLs returned 5.6.1 and passed topic selection, feedback, missed-answer review and journal navigation. Seven targeted local academy tests passed. S49–S50 still need CP04 Fieldcraft integration.

Branch follow-ups • `6f6f311` adds two passing journal checks covering unreadable storage, concurrent edits and print popup content. Native printing is unverified. `bbee0e6` strengthens identity validation. Four targeted Node checks passed. No new weapon statistics. No reliable quota telemetry. Use bounded checkpoints. Windows managed teardown remains the documented workaround.

S58: check for documented BF6 data access and redistribution terms, then identify an independent patch-matched source for one candidate record. Keep numerical publication disabled pending evidence. If blocked, continue S09 evidence schema.

## Strategy milestone history

CP05.2 on codex/strategy-first, merged 75ea786 and ba56092 at 1817bb1. Strategy first. S09 deferred. Release 6d63ce2f2f83ce80e2a8017b3956e693a30a3fad pushed to main for v5.6.0. S39–S45 implemented. S46–S50 tracked below in the session register. No changes to journal storage, weapon data or calculators.

2026-12-19 local evidence • node --check for strategy and worker, 4 production integrity checks and 7 targeted Chromium tests passed. Covered all six decisions, filters, solo switch, keyboard, text alternative, progress after reload, 320/390/768/1440/3440 px, journal navigation, offline restart, academy styles, manual search, relative sector scoring and focused navigation. All three new source URLs opened. No manual screen-reader verification. Explicit server teardown ended normally despite WinError 10054 after browser disconnect. Use the explicit Windows runner because default shutdown is unresolved.

### Strategy release accepted • December 19

Both https://roshanravan.omg.lol/occulta1337/?view=strategies and https://roshanravan.github.io/occulta1337/?view=strategies served 5.6.0. Four live Chromium checks passed including offline. GitHub runs succeeded for quality 50548377049, browser 50548377062, Pages 50548375390 and live smoke 50548377089. Training followed in 5.6.1. Fieldcraft connections depend on CP04.

## Saved evidence

- 09dbf8e established the scope, roadmap, tracker and baseline.
- 4b1b49c shipped v5.5.0. S02–S08 cover training help, eight separate examples, compatible journal history, optional stats, goals, filters, backup validation and filtered reports. The standalone review remains separate.
- 56 Node checks and 51 local Chromium cases passed. The opt-in live smoke ran separately. Release checks succeeded for [quality](https://github.com/roshanravan/occulta1337/actions/runs/49950430536), [browser](https://github.com/roshanravan/occulta1337/actions/runs/49950430091), [Pages](https://github.com/roshanravan/occulta1337/actions/runs/49950427201) and [live smoke](https://github.com/roshanravan/occulta1337/actions/runs/49950430203).
- 71e8371 adds regression coverage and a Windows runner only. Three targeted Node cases and two local browser tests passed. Both journal tests passed on each public route below, including backup restoration and goal tracking. No production code changed after 4b1b49c.
- Windows Playwright-managed shutdown hung after assertions. HTTP/1.1 fixed local loading stalls. Use `python tests/browser/run_local.py journal.spec.mjs` with Playwright 1.56.1 and Chromium for targeted checks when needed. Explicit server cleanup exited successfully despite a socket reset on browser disconnect. Default Windows teardown remains unresolved.
- Print dialog output was not manually inspected. CP03 has preliminary notes only. CP04–CP12 remain outstanding, including API feasibility, personal screenshots, permission checks and final v6 gates. See BLOCKERS.md. No further tests running.

# Baseline 2026-12-16

Main 138aaac matched origin. The static index owns navigation, themes, search, calculators, training and storage handlers. Modules cover academy reflections, standalone match review, maps, profiles, loadouts, frame analysis and benchmarks. Three JSON catalogs supply map, game item and loadout data. The manifest and network-first worker support offline use. External hardware images depend on connectivity.

The journal and single review use distinct storage. The journal accepts unbounded imports and lacks history filters. The awareness diagram and quiz serve separate purposes. Preserve both. Existing coverage notes and release gates are historical evidence only.

Quality runs Node tests, module syntax and one catalog parse. Browser runs pinned Chromium. Live smoke runs weekly, manually or on workflow edits. Player probe runs manually or on workflow edits. See RESEARCH_REGISTER.md for results.


## Independent CP03 checkpoint • 2026-12-21
Branch chatgpt/cp09-cp10. 22 source records, 18 research-only candidates, 10 existing-card audit (9 documented, 1 conflicting), 6/6 targeted Node evidence tests. No current-game independent verification, no browser run, no production changes. See CHATGPT_CP03_HANDOVER.md. 51/112 sessions completed; 27 in progress; 34 pending. Next: Resolve conflicting IFV/MBT seat count in existing seats card with conditional, non-numeric text on a tested branch; run legitimate current-build PC game UI checks for revive, smoke, interaction and vehicle HUD before publishing candidates. Continue outstanding CP08/CP09/CP10 permissions and browser QA; no deployment.

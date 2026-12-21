# ChatGPT CP09 / CP10 handover — 2026-12-21

## Boundary
Independent development branch: `chatgpt/cp09-cp10`. Based on saved recovery commit `de1a5871c8f475e56ea1bb5d22b48c0c742c5f67`. Production v5.9.0 and Codex recovery branch `codex/strategy-first` were not modified. No deployment or release authorization implied by this handover. No other repository modified.

## Actual changes
- `index.html`: CP09 PC optimization playbook (CPU/GPU limits, frame pacing, NVIDIA/AMD, Windows, VRR/HDR, input/audio, thermals, repeatable measurement, illustrative profiles), equipment identification/photography status. CP10 expanded HQ, founding timeline/rules, founder profile, founding comeback, original game-chat humor, consent-aware gallery, recruitment and FAQ. Existing 24 image elements in the hardware section (23 equipment entries plus existing image) and existing anchors preserved.
- `assets/frame-analysis.mjs`: finite positive input checks, sample count limit 200,000, sparse-array rejection, overflow-resistant average, nonfinite FPS rejection. Preserves percentile convention and minimum 100 samples for 1% low.
- `tests/cp09-cp10.test.mjs`: six targeted tests.
- `SESSION_TRACKER.json`: branch-specific evidence; no changes to unrelated CPs.

Commits: `766086fd97ee420ee00c77fa9c1312cfc2326992`, `fc8cc681de654724cd5e4833a3a7a09413fc0b97`, `af8ac5d25b8508552d558ea066fff33c84d6d63f`.

## Evidence and source references
- [Intel PresentMon](https://github.com/GameTechDev/PresentMon), frame capture and comparative measurement.
- [NVIDIA system latency optimization guide](https://www.nvidia.com/en-gb/geforce/guides/system-latency-optimization-guide/), latency considerations; game support varies.
- [AMD FreeSync](https://www.amd.com/en/products/graphics/technologies/freesync.html), adaptive refresh.
- [Microsoft windowed game optimizations](https://support.microsoft.com/en-us/windows/hardware/display-graphics/optimizations-for-windowed-games-in-windows-11), applies to supported DX10/11 windowed/borderless games.
- [Microsoft Auto HDR](https://support.microsoft.com/en-us/windows/hardware/display-graphics/use-auto-hdr-for-better-gaming-in-windows).
- [ASUS PG32UCDM specifications](https://rog.asus.com/us/monitors/27-to-31-5-inches/rog-swift-oled-pg32ucdm/spec/), nominal 4K/240 Hz; not actual latency.
- G913 stock retail configuration is reference only; exact installed CPU/GPU model requires owner verification. See existing GEAR_AUDIT.json and GEAR_MEDIA.md. No redistribution permission inferred from product pages.
- Founding story and community philosophy are owner recollections, not independent match statistics. No consent inferred for additional members or media.

## Tests and limitations
Ran `node --test tests/cp09-cp10.test.mjs` on the staged page and retrieved relevant modules: 6/6 passed. Includes frame timing, eDPI, game rate validation, frame sample percentiles, extreme numeric handling, synthetic benchmark comparisons and malformed import, unique anchors and existing gallery image count. Chromium wrapper exists but its executable `/usr/lib/chromium/chromium` is missing; full browser, mobile, accessibility, service worker and production smoke tests were not performed in this environment. The existing documented Windows browser-runner issue was not retested. Do not mark CP09 or CP10 globally complete.

## Remaining
- S79 complete the existing calculator/interactive regressions; S81/82 browser review; S83 owner settings; S84 22 exact-model photos pending rights or owner-supplied photos (one existing PD controller reference retained); S86 wider QA.
- CP10 browser QA, live Discord invite validation, optional member-approved profiles, achievements and images. Never fabricate content or publish private conversations.
- Loadout screenshots will be supplied separately by owner. No screenshots were received or committed; no changes to loadout data. Keep screenshot extraction private until separately authorized.
- Keep all 185 requirements, 112 sessions and 12 checkpoints intact.

## Exact next action
Fetch latest main and the recovery branch, review this independent branch's diff and check for intervening changes. Run repository quality checks, existing calculator and browser regression suites, targeted responsive HQ and PC guide checks, and offline/cache migration tests. On a later versioned release, bump the service worker cache and changelog according to existing release process. Merge/deploy only after applicable acceptance tests pass. Continue rights-cleared hardware photography separately from unrelated work.

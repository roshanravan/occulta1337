## Current checkpoint

CP05.2 active on codex/strategy-first, merged 75ea786 and ba56092 at 1817bb1. Strategy first. S09 deferred. Release 6d63ce2f2f83ce80e2a8017b3956e693a30a3fad pushed to main for v5.6.0. S39–S45 implemented. S46–S49 and final S50 academy QA remain. No changes to journal storage, weapon data or calculators.

2026-12-19 local evidence • node --check for strategy and worker, 4 production integrity checks and 7 targeted Chromium tests passed. Covered all six decisions, filters, solo switch, keyboard, text alternative, progress after reload, 320/390/768/1440/3440 px, journal navigation, offline restart, academy styles, manual search, relative sector scoring and focused navigation. All three new source URLs opened. No manual screen-reader verification. Explicit server teardown ended normally despite WinError 10054 after browser disconnect. Use the explicit Windows runner because default shutdown is unresolved.

### Strategy release accepted • December 19

Both https://roshanravan.omg.lol/occulta1337/?view=strategies and https://roshanravan.github.io/occulta1337/?view=strategies served 5.6.0. Four live Chromium checks passed including offline. GitHub runs succeeded for quality 50548377049, browser 50548377062, Pages 50548375390 and live smoke 50548377089. Next S46–S49 training. Fieldcraft connections depend on CP04.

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

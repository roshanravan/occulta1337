# Verified production results

[Official v5.10.0 release](https://github.com/roshanravan/occulta1337/releases/tag/v5.10.0) published as latest, not a prerelease. Main and the annotated tag resolve to dca93105d62ae7590fb1c4fbc1b84ef734f5756f. Release branch codex/release-v5.10.0. Integration codex/integration-cp03-08-09-10 at b347901. Recovery codex/strategy-first unchanged at de1a587. The records branch codex/release-v5.10.0-records adds only evidence after deployment.

| GitHub Actions run | Result |
|---|---|
| [Candidate quality](https://github.com/roshanravan/occulta1337/actions/runs/50923545791) | 85 passed and syntax checks passed |
| [Candidate browsers](https://github.com/roshanravan/occulta1337/actions/runs/50923545804) | 71 passed, live smoke separate |
| [Production quality](https://github.com/roshanravan/occulta1337/actions/runs/50924030406) | 85 passed |
| [Production browsers](https://github.com/roshanravan/occulta1337/actions/runs/50924030395) | 71 passed, live smoke separate |
| [Pages](https://github.com/roshanravan/occulta1337/actions/runs/50924027944) | Deployed |
| [Live verification](https://github.com/roshanravan/occulta1337/actions/runs/50924030356) | 1 passed |
| [GitHub publication](https://github.com/roshanravan/occulta1337/actions/runs/50924639777) | Published |
| [Tag quality](https://github.com/roshanravan/occulta1337/actions/runs/50924639876) | 85 passed |
| [Tag browsers](https://github.com/roshanravan/occulta1337/actions/runs/50924639850) | 71 passed, opt-in smoke executed separately on main |
| [Independent API probe](https://github.com/roshanravan/occulta1337/actions/runs/50924639866) | HTTP 404, CP11 remains blocked |

The custom domain at 390px and GitHub Pages entry at 1440px both reached https://roshanravan.omg.lol/occulta1337/ with version 5.10.0. Home navigation, Strategies, Academy, Fieldcraft, Training, PC tools, Weapon Lab, maps, the 173-entry dictionary and GTFO callout, profile, empty private viewer, HQ and all 23 Gear cards were checked. The initial probe attempted offscreen keyboard activation. Following the gallery link and bringing each card into view verified tower and controller enlargement, image decode, Escape and focus restoration. No unexpected online console or page errors in the completed checks. Offline HQ and importer controls passed via both routes. Seven deployed files matched the working tree after line ending normalization (index, manifest, worker, private loadouts, HQ, Fieldcraft data and frame analysis).

A clean persistent Chromium profile seeded on live v5.9.0 survived the live upgrade with all 11 synthetic storage values and a separate cache sentinel intact. The old application cache was removed and occulta-hq-v5.10.0 remained. Offline HQ, import controls and controller enlargement passed. Existing backup tests passed. Browser and test-server socket resets on disconnect did not fail assertions. Use run_local.py for explicit Windows server teardown. Handover notes remain immutable historical evidence. Review covered changed paths and Git additions, synthetic imports, request and storage assertions. No owner archives, private screenshots, real submissions, credentials or new third-party media identified. Discord target reviewed without confirming invite validity.

| Checkpoint | Complete | Active | Pending |
|---|---:|---:|---:|
| CP01 | 1 | 0 | 0 |
| CP02 | 7 | 0 | 0 |
| CP03 | 4 | 8 | 0 |
| CP04 | 18 | 0 | 0 |
| CP05 | 12 | 0 | 0 |
| CP06 | 2 | 3 | 2 |
| CP07 | 0 | 2 | 11 |
| CP08 | 5 | 3 | 0 |
| CP09 | 6 | 1 | 1 |
| CP10 | 3 | 3 | 0 |
| CP11 | 0 | 0 | 7 |
| CP12 | 0 | 0 | 13 |

## v5.10.0 production verified on December 21, 2026

[Published release](https://github.com/roshanravan/occulta1337/releases/tag/v5.10.0) and main point to `dca93105d62ae7590fb1c4fbc1b84ef734f5756f`. Pages, live smoke, both routes and native migration passed. See [production evidence](RELEASE_5_10.md). Stop here. The 185 requirements and 112 sessions are unchanged, with 58 complete (51.8%), 20 active and 34 pending. Future work starts with S84 only on a new instruction. Earlier gates below are historical.

## Historical release preparation

Owner authorized the release from b347901. The initial sentinel also disappeared on unchanged v5.9.0. A persistent Chromium profile with a controlled reload before seeding and all old clients closed for activation passed the native upgrade on both loopback hostnames. The server-off check passed. The targeted browser regression passed with all 11 synthetic storage keys and an unrelated cache intact. The cause of the initial environment reset is unconfirmed. No storage-clearing workaround was added.

The final gate is the exact release commit in Actions, followed by Pages, both live routes, a seeded profile upgrade and the opt-in smoke test. See the GitHub release for the live results. Earlier hold and handover entries are historical. Session totals remain 58 complete, 20 in progress and 34 pending across 112 sessions, 185 requirements and 12 checkpoints.

### Rollback

Last good production was 8b140945a35b15f96208a8bb372b1756b86a5c35. Fetch main and create a recovery branch at its current tip. For an unchanged v5.10.0 tip, reverse the release range with git revert --no-commit 8b14094..HEAD after checking that the range is linear. If newer changes exist, reverse only the release commits and preserve later work. Check the restored application against the baseline, commit the rollback and run quality, browser and cache checks before a normal fast-forward push to main. Verify Pages, both routes, v5.9.0 cache, offline reload and existing user data. Never force-push or clear user storage.

### Evidence

The tag identifies the production SHA. Check that SHA in Actions for Quality, Browser, Pages and Live website verification. Save post-deployment evidence separately so the tested production commit is immutable. The four checkpoint handovers remain historical evidence. The Discord links point at the same public invite. No invite was accepted or validated.

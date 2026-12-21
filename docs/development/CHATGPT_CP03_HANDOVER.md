# CP03 — bounded Fieldcraft research and verification
Date: 2026-12-21 Eastern. Branch: chatgpt/cp09-cp10. Research only; no production or Codex branch changes, no private loadout or member data.

## Results
- 22 source records: 7 official BF6 guides, 1 official patch-note record, 5 community reports, 5 creator video metadata records, 2 historical Battlefield references and 2 comparative games references.
- 18 distinct research-only exercise candidates; none promoted to published cards. Original exercises are hypotheses/practice prompts, not confirmed new game mechanics.
- All 10 existing cards cross-checked: nine have official documentary support, one has conflicting primary sources. Independent runtime validation: zero.
- The EA Help and EA vehicle article differ in IFV/MBT capacities (EA03 vs EA06). Counting exterior riders may partially explain tank difference but is unverified. Correct the existing seats entry before expanding it: omit numerical capacity and use actual deployment UI; independently verify current build and variant. No live change in this research package.
- EA04 and EA01 support in-game revive/drag eligibility and charge choices, EA05 documents smoke marker behavior, EA06 documents vehicle equipment and squad-spawn capability but not seat-specific radar behavior. EA08 identifies only one specific Skip Revive regression. Do not conflate official description with reproduction.
- R01/C01/C03 and R02/C02 are dated or indexed community leads, not current-build observations. No footage, captions, transcripts or authored creator advice reproduced. Prior register remains intact.
- Historical BF2042 and BFV research, plus Halo Infinite and historical Overwatch beta documentation, supports only general game UI/goal review principles. No cross-title mechanics imported.
- 6/6 Node integrity tests passed on the exact evidence JSON and branch Fieldcraft module fetched for this review (node --test tests/cp03-evidence.test.mjs). Not game or browser tests. No app files touched; prior Windows browser runner shutdown workaround remains recorded; previous independent branch browser checks remain unexecuted due to missing Chromium.
- Source rights for reuse not established: links and short original paraphrases only. No copied graphics, transcripts, stats tables, private screenshots, or third-party databases. Sym.gg remains a reference, not redistribution permission.

## Remaining / reproducible verification plan
Use permitted private or practice BF6 sessions, record date, visible build, mode, platform, input settings, class, vehicle variant and seat when relevant, anonymized UI result, and whether observed result matches documentation. Compare an independent second observation; mark any unknown as null. First resolve seat counts, then test revive prompt, charge/health UI, interrupted progress and smoke marker changes; verify IFV indicator availability by equipment/seat/occupancy. Do not publish until evidence and rights gates pass. Expand research across all remaining topics and deduplicate by mechanic and learning goal. Target 200–300 is conditional; 18 research candidates do not count as verified cards. S10/S16/S17 bounded research passes complete; S11–S15 and S18–S20 remain open.

## All checkpoint sessions (tracker-derived)
| CP | Completed | In progress | Pending | Total |
|---|---:|---:|---:|---:|
| CP01 | 1 | 0 | 0 | 1 |
| CP02 | 7 | 0 | 0 | 7 |
| CP03 | 4 | 8 | 0 | 12 |
| CP04 | 18 | 0 | 0 | 18 |
| CP05 | 12 | 0 | 0 | 12 |
| CP06 | 2 | 3 | 2 | 7 |
| CP07 | 0 | 2 | 11 | 13 |
| CP08 | 3 | 5 | 0 | 8 |
| CP09 | 2 | 5 | 1 | 8 |
| CP10 | 2 | 4 | 0 | 6 |
| CP11 | 0 | 0 | 7 | 7 |
| CP12 | 0 | 0 | 13 | 13 |

Total 51/112 completed; 27 in progress, 34 pending. 185 approved requirements not individually enumerated, so no requirements-completion percentage claimed. Production last recorded v5.9.0; not deployed or rechecked here.

Next action: Resolve conflicting IFV/MBT seat count in existing seats card with conditional, non-numeric text on a tested branch; run legitimate current-build PC game UI checks for revive, smoke, interaction and vehicle HUD before publishing candidates. Continue outstanding CP08/CP09/CP10 permissions and browser QA; no deployment.

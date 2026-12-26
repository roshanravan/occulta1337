## CP13 scope extension — OCCULTA AI & Legendary Misfits Discord (planning only)

Owner approved adding AI and Discord integration to the roadmap on December 25, 2026. Production remains paused at reported v5.13.0; this documentation update authorizes no implementation, infrastructure provisioning, bot installation, API usage, payments or deployment.

Preserve all CP01–CP12 requirements and their 112 sessions as the original baseline. The owner's latest report states 63 completed, 21 active and 28 pending (56.25%); the checked-in baseline tracker currently reports 62 completed, 22 active and 28 pending. Reconcile against release evidence on resumption; do not invent completion or change baseline counts here. CP13 comprises seven additional planned sessions, tracked separately until the successor roadmap schema and tests are reconciled. Neither CP12 nor v6 acceptance is waived.

### CP13 — seven planned sessions (0/7 complete)

| Session | Scope | Acceptance gate | Estimate |
|---|---|---|---:|
| AI-01 | Read-only R&D and architecture comparison | Evaluate Cloudflare-native AI, OpenAI, Google Gemini, optional OpenRouter/Groq; verify model availability, quotas, charges, terms, Discord interaction modes and data handling. Record sources and owner decisions. | 2–3 h |
| AI-02 | Secure shared AI service | Cloudflare Worker backend and provider adapters, server-side secrets, provider/model selection, usage caps, no paid fallback by default, abuse prevention, safe errors and kill switch. | 2–4 h |
| AI-03 | Website knowledge retrieval | Reuse eligible existing structured data and documents. Version and cite approved public knowledge, handle incomplete/patch-sensitive material, enforce private/public boundaries and exclude restricted data. | 3–5 h |
| AI-04 | Website assistant | Add accessible, responsive OCCULTA AI chat and intelligent search with source links, optional modes for in-game Battlefield advice, PC hardware, Academy and community/navigation; preserve themes, PWA and non-AI functionality. | 3–5 h |
| AI-05 | Discord companion | Legendary Misfits bot; slash commands first, scoped mentions and opt-in channels only after feasibility and permissions review. Commands for gaming questions, loadouts, maps, comparisons, hardware, settings, academy, rules, updates, squad requests, feedback and help. Controlled announcements and welcome functions; no unsolicited DMs. | 3–5 h |
| AI-06 | Protected website-to-Discord control center | Owner-only access with server-side authorization, channel allowlists, read/reply via bot identity, human-approved announcements, AI response review, configurable provider/prompt settings, separate channel/provider controls, usage telemetry, retention controls and audit trail. No user-account impersonation or broad administrator bot permissions. | 4–8 h |
| AI-07 | Safety, privacy, cost and production-readiness audit | Verify prompt injection defense, rate limits, Discord request signatures, permissions, secret leakage, privacy and consent, age-appropriate interaction, opt-out/deletion, untrusted content, offline fallback, accessibility, provider outages, hard spending boundaries, regression and rollback. Release only on separate explicit authorization. | 3–5 h |

Estimated additional active effort: 20–35 hours, subject to R&D and provider availability. These are planning estimates, not verified durations. Tentative incremental release sequencing: existing quick wins, backend foundation, website assistant, Discord companion, control center, then integrated acceptance. Version numbers will be assigned against the actual release history.

### Architectural constraints

- Preserve GitHub Pages and the existing URLs; Cloudflare hosts only the secure online service. Keep existing offline functionality available when AI is unavailable.
- Prefer a single shared intelligence service and provider-independent interface. Cloudflare Workers AI is the initial free-only candidate; owner-supplied OpenAI and Google Gemini API credentials are optional, with other providers considered during R&D. OpenAI API charges are separate from ChatGPT Plus.
- Secrets must stay on the server (Cloudflare secret bindings or equivalent); no API keys, bot tokens, private archives, private journals, chat histories or raw logs in Git, client code, public indexes or browser storage.
- Free-only mode is the default. Verify actual provider terms/free quotas on implementation, reject requests when limits are reached, never automatically switch to a billable provider or upgrade service, and require explicit approval for any spending. Use per-provider/user/channel rate limits and usage accounting; no paid infrastructure without approval.
- Use retrieval-grounded answers from authorized public source material, not training on private messages. Respect source permissions and Discord developer rules; do not scrape Discord or use API-derived message content for model training without express permission. Do not index private messages or member content without appropriate authorization. Separate factual, historical, patch-sensitive and unverified content.
- Restrict the assistant to video-game mechanics, technology and community purposes; no real-world tactical instruction, cheating tools, harassment, or disclosure of private information. Support age-appropriate use and platform eligibility/age requirements. Never give the model arbitrary execution or moderation privileges.
- Discord HTTP interactions are the initial architecture candidate; continuous message events require a separate persistent Gateway feasibility/permissions decision. Disable unsolicited automation by default and require human approval for consequential community actions.

### Execution hold

No further work until the owner explicitly resumes. Start with AI-01 research and reconcile the original roadmap tracker before implementation. CP13 is an addition, not a replacement of unfinished CP01–CP12 tasks. Record seven new sessions as pending in the successor tracker only after approving the tracker migration and adapting its existing 112-session invariant. No change to production, CI configuration, release authorization or current site functionality in this planning update.

---

## Quick wins through v5.12.1

Production da4f23489ff8418aed6dd28019cd4ec3bbd9c6c8 and both public URLs verified. [Release evidence](QUICK_WIN_RELEASES.md) supersedes older next actions. S100, S102, S103 and S109 complete for this audit. S110 and S111 active. 62 complete, 22 active, 28 pending of 112 (55.4% by session). Preserve 185 approved items and 12 checkpoints. The v6 release remains open.

Next on included allowance confirmation, verify any supplied owner extraction and ZIP against original photos before preparing screened derivatives. If unavailable, audit keyboard focus and accessible names in S104 across all focused views. Defer unresolved S84 permissions.

## v5.10.0 production verified on December 21, 2026

[Published release](https://github.com/roshanravan/occulta1337/releases/tag/v5.10.0) and main point to `dca93105d62ae7590fb1c4fbc1b84ef734f5756f`. Pages, live smoke, both routes and native migration passed. See [production evidence](RELEASE_5_10.md). Stop here. The 185 requirements and 112 sessions are unchanged, with 58 complete (51.8%), 20 active and 34 pending. Future work starts with S84 only on a new instruction. Earlier gates below are historical.

## v5.10.0

Owner authorized v5.10.0 only. Stop after verification. S84 remains the next research priority for a future session. No session or checkpoint was closed by packaging.

## December 21, 2026 • codex/integration-cp03-08-09-10

Integration gate supersedes the earlier execution order. All 185 requirements, 112 sessions and 12 checkpoints remain. Await explicit owner authorization. Before release verify the candidate CI and ref ancestry, review public content and invitation status, then separately plan the version, cache ID and changelog. Keep private archives and CP03 proposals unpublished.

# Priority update • December 20, 2026

Hardware photography remains the priority. S84: review exact-model, reuse-cleared photography against GEAR_AUDIT.json, starting with the G913 and Kraken V4. Keep the local illustrations when evidence is missing. Continue S13–S15 source verification while awaiting rights. Do not begin another major milestone before the gallery priority is resolved.

# Execution order • 2026-12-19

P0: Checkpoint recovery and repository integrity.
P1: Complete the My Strategies section.
P2: Complete tactical training and gameplay guides.
P3: Resume journal implementation.
P4: Weapon Intelligence Lab and data research.
P5: Continue remaining approved v6 requirements.

CP07 research queue — Sym.gg charts, comparison and mechanics plus the credited Dr. Smiley Henry simulator. See RESEARCH_REGISTER.md for URLs and data conditions. Initial source review started after strategy acceptance. See WEAPON_EVIDENCE.json for the held S58 candidate. CP04 integration delivered. See S11–S15 follow-up in the research register.

# Roadmap to v6

Use APPROVED_SCOPE.md for acceptance requirements and SESSION_TRACKER.json for execution evidence.

## CP01

- S01 Repository audit and tracker

## CP02

- S02 Training explanations
- S03 Journal examples
- S04 Journal data model
- S05 Journal interface
- S06 Journal history
- S07 Journal backup and reports
- S08 Journal QA

## CP03

- S09 Research methodology
- S10 Official Battlefield research
- S11 Reddit infantry
- S12 Reddit vehicles
- S13 YouTube infantry
- S14 YouTube vehicles and gadgets
- S15 Steam and communities
- S16 Previous Battlefield titles
- S17 Comparable games
- S18 Consolidation
- S19 Verification
- S20 Research audit

## CP04

- S21 Database architecture
- S22 Core interface
- S23 Universal gameplay
- S24 Assault
- S25 Engineer
- S26 Support
- S27 Recon
- S28 IFV and tank
- S29 Aircraft
- S30 Gadgets
- S31 Objectives
- S32 Awareness and mistakes
- S33 Filters
- S34 Favorites and random tips
- S35 Tip of day
- S36 Related tips and references
- S37 Offline
- S38 Fieldcraft QA

## CP05

- S39 Mobile Overwatch
- S40 OCCULTA doctrine
- S41 Gameplay styles
- S42 Class priorities
- S43 Objective decisions
- S44 Four-sector awareness
- S45 OODA
- S46 Gaming psychology
- S47 Quizzes
- S48 Academy organization
- S49 Academy integration
- S50 Academy QA

## CP06

- S51 Map audit
- S52 Zones and modes
- S53 Vehicles
- S54 Photographs
- S55 Overhead layouts
- S56 Map knowledge
- S57 Map QA

## CP07

- S58 Weapon source research
- S59 Catalog audit
- S60 Numerical verification
- S61 Database
- S62 TTK and STK
- S63 DPS and magazine
- S64 Falloff
- S65 Comparison
- S66 Attachment builder
- S67 Projectile travel
- S68 Recoil and spread
- S69 Mathematical testing
- S70 Weapon QA

## CP08

- S71 Loadout architecture
- S72 Screenshots
- S73 Attachments and stats
- S74 Galleries
- S75 Comparison and favorites
- S76 Gaming history
- S77 Articles
- S78 Profile QA

## CP09

- S79 PC calculator audit
- S80 Optimization research
- S81 NVIDIA and AMD
- S82 Input display audio
- S83 Personal settings
- S84 Hardware photographs
- S85 Media galleries
- S86 PC QA

## CP10

- S87 Community HQ
- S88 Founding story and rules
- S89 Profiles and hall of fame
- S90 Media and expressions
- S91 Recruitment and Discord
- S92 Community QA

## CP11

- S93 EA API
- S94 Tracker API
- S95 Alternative providers
- S96 Authentication and validation
- S97 Caching
- S98 Dashboard prototype
- S99 Feasibility report

## CP12

- S100 Navigation and search
- S101 UI consistency
- S102 Mobile tablet
- S103 Desktop ultrawide
- S104 Accessibility
- S105 Performance
- S106 Offline PWA
- S107 Persistence
- S108 Regression
- S109 Domain deployment
- S110 Documentation
- S111 Roadmap audit
- S112 v6 milestone

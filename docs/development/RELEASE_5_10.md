## v5.10.0 release acceptance

Owner authorized the release from b347901. The initial sentinel also disappeared on unchanged v5.9.0. A persistent Chromium profile with a controlled reload before seeding and all old clients closed for activation passed the native upgrade on both loopback hostnames. The server-off check passed. The targeted browser regression passed with all 11 synthetic storage keys and an unrelated cache intact. The cause of the initial environment reset is unconfirmed. No storage-clearing workaround was added.

The final gate is the exact release commit in Actions, followed by Pages, both live routes, a seeded profile upgrade and the opt-in smoke test. See the GitHub release for the live results. Earlier hold and handover entries are historical. Session totals remain 58 complete, 20 in progress and 34 pending across 112 sessions, 185 requirements and 12 checkpoints.

### Rollback

Last good production was 8b140945a35b15f96208a8bb372b1756b86a5c35. Fetch main and create a recovery branch at its current tip. For an unchanged v5.10.0 tip, reverse the release range with git revert --no-commit 8b14094..HEAD after checking that the range is linear. If newer changes exist, reverse only the release commits and preserve later work. Check the restored application against the baseline, commit the rollback and run quality, browser and cache checks before a normal fast-forward push to main. Verify Pages, both routes, v5.9.0 cache, offline reload and existing user data. Never force-push or clear user storage.

### Evidence

The tag identifies the production SHA. Check that SHA in Actions for Quality, Browser, Pages and Live website verification. Save post-deployment evidence separately so the tested production commit is immutable. The four checkpoint handovers remain historical evidence. The Discord links point at the same public invite. No invite was accepted or validated.

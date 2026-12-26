# CP08 / v5.13.0 release verification

Production SHA e1b32ef38f963be8251f8206f71d3884d16a6df6 includes the initial data release 461a6b932a30df949c2d4cad1cc755ccc538586b. Previous production was da4f23489ff8418aed6dd28019cd4ec3bbd9c6c8. The codex/v5.13-loadouts branch holds the after-deployment evidence.

## Data review

All 41 photo numbers and names matched exactly once and all files decoded. Public records contain only the capture date, ordinal and reviewed gameplay fields. The projection excludes input filenames, extraction commentary and personal metadata. Each cropped WebP masks the upper-right account area. File structure tests allow only compressed pixel data. Combined image size is 7,036,110 bytes. Temporary source review sheets were removed. The public dataset and image folder contain no private imports.

Class counts are 3 Assault, 2 Engineer, 2 Recon and 1 Support. There are 33 separate weapon screens. Fourteen screens show Equipped at capture. Fourteen attachment labels, 205 populated stat values and 29 displayed badge levels were preserved. Zero is a recorded value. Missing and unreadable fields remain unknown. Two blurred identifications remain tentative. Class links require exact weapon and variant matches. The L115 and DRS-IAR screens do not establish attachments for the differently named builds in the class slots. The two earlier historical reports remain separate. No new weapon presets, attachment guesses or claims of current equipment.

## Acceptance and production

The first candidate's generated path prefix failed the static file check. Listing each path explicitly fixed it. [Candidate quality](https://github.com/roshanravan/occulta1337/actions/runs/51863058251) passed 88 tests. [Candidate Chromium](https://github.com/roshanravan/occulta1337/actions/runs/51863058267) passed 84, with live smoke separate.

[Pages](https://github.com/roshanravan/occulta1337/actions/runs/51863409006) deployed the initial release. [Production quality](https://github.com/roshanravan/occulta1337/actions/runs/51863410643), [browser](https://github.com/roshanravan/occulta1337/actions/runs/51863410645) and [live smoke](https://github.com/roshanravan/occulta1337/actions/runs/51863410708) passed. The same test cases are counted once.

### Upgrade verification

The first production check with fresh contexts passed. An existing browser profile retained v5.12.1 HTML for the profile URL despite activating v5.13.0. Revision r2 uses cache reload on navigations so older HTTP entries cannot replace current HTML. A local regression serves a prior profile with an hour-long freshness lifetime, upgrades the worker and verifies 41 cards. Three focused Chromium cases and six Node checks passed after this change. [Final deployment](https://github.com/roshanravan/occulta1337/actions/runs/51863771807), [quality](https://github.com/roshanravan/occulta1337/actions/runs/51863773338) and [browser regression](https://github.com/roshanravan/occulta1337/actions/runs/51863773386) track the final SHA.

## Recovery

If a rollback is needed, branch from current main and revert e1b32ef, 461a6b9 and 47c1cb0 in that order. Keep d49660c and any subsequent independent updates. Verify the restored version, cache and storage migration before a normal push. Retest the two entry routes. Do not rewrite shared history.

## Live checks

After the correction, the previously stale profile visibly changed from zero cards on 5.12.1 to 41 on 5.13.0. Both older application caches retired, leaving the r2 cache and unrelated sentinel. Synthetic journal, favorite and theme survived. All 41 photos decoded after offline reload.

At 390 px on the custom domain and 1440 px from the GitHub Pages entry URL, fresh contexts displayed 41 cards without an import. Verified 8 class slots and 33 weapon screens using the filters, ELR-40 Warfighter enlargement and THERMAL 6.00X detail. All 41 media hashes, data and viewer module matched the release cache. The deployed worker matched the final source. Both routes decoded all photos offline. Zero online page or console errors in these checks. The separate deployed Pages smoke test passed after the correction.

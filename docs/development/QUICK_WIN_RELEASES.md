# Incremental production verification

| Release | Main SHA | Pages | Production smoke | Browser |
|---|---|---|---|---|
| 5.11.0 gallery | fec2a3c | 50937444951 | 50937446914 | 73 passed on candidate 50936931891, main 50937446774 green |
| 5.12.0 timeline | ac4488c | 50937845532 | 50937846787 | 74 passed 50937846788 |
| 5.12.1 navigation | da4f234 | 50938347497 | 50938349798 | 76 passed 50938349731 |

All three releases passed quality checks and the separate production smoke test. Latest quality run 50938349741 passed 85 Node cases. One production-only case is excluded from local browser runs and passed on the deployed URL. The latest automated test count excludes the separate 7 viewport cases and 1 tracker consistency test stored here. The gallery harness used generated test data in isolated Chromium with networking offline during synthetic imports. No owner files or extracted records were available. Keep the v5.10.0 hold patch outside Git.

On each release, the custom domain at 390px and GitHub Pages URL at 1440px returned the expected version and canonical domain. Verified service worker cache, offline archive, local selection, photo decoding and clearing. On v5.12.0 and later also verified undated history and filtering. On v5.12.1 verified keyboard search and both community cross-links. Viewport checks cover 63 view and size combinations in Chromium emulation. Physical device and other engine verification remain separate.

The header count of 185 comes from APPROVED_SCOPE.md. The audit verified session assignments, not 185 individual requirements. No per-item IDs were provided. Keep CP08 source gaps, community permissions, photo licenses, unverified numbers and CP11 API availability open.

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
| CP12 | 4 | 2 | 7 |

## Rollback

Fetch main and branch from its current tip. Revert the affected release using git revert in reverse chronological order, retaining subsequent independent changes. Compare the result with the prior working release, assign a fresh cache identifier and test the restored version, storage migration and both live routes. Push normally without rewriting main or clearing user storage. The prior stable commits are ac4488c, fec2a3c and dca9310.

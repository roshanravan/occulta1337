# CP08 — Private loadout archive (bounded development, 2026-12-21)
Branch: chatgpt/cp09-cp10. Production and Codex branch unchanged. Owner selected CP08, then CP10, then CP03 as separate turns.

## Deliverables
- Local-only JSON importer validates the owner's private extraction format; class slots and customization screens remain separate, preserving uncertain or absent fields and displayed zero values.
- Filter by class or record type, search, session-only favorites, compare two records, see capture date and source filename. Original images are selected from extracted files by exact filename and displayed using local object URLs; no upload, URL inputs or persistence.
- Public historical archive, existing data, comparison and favorites left intact. Add owner-described loadout philosophy note; fuller articles still await owner-reviewed material.
- Private source photos and extraction are intentionally not in GitHub. Retained separately with the owner. Do not publish them without separate approval.
- Service worker core manifest includes the new module; version/cache constants unchanged pending controlled release.

Commits: ca74b7baaa8c2490a4e14de91ec0ba7667cef9c6, 6ba23a6682f54c1e49106c90dd0d1a4d8011f6ae, 182c13e9423ade98bfce5719e70a3783770acf48, 96823eab782631aa0e9a9a22aaa0406ace813e07.

## Verification
6/6 Node fixture tests passed; private source validated 41/41 records locally; HTML duplicate ID check passed. Browser executable unavailable; no live deployment.
The prior Windows runner shutdown workaround remains documented; do not assume it was retested here. No merge or deployment.
Test: `node --test tests/private-loadouts.test.mjs`. The private-source test was performed locally and is not part of public fixtures.

## Remaining and next action
S72 completed for supplied screenshot set only. S73/S74/S76/S77/S78 remain in progress. Missing slots, blurred images, and invisible attachment names remain unknown. Run full browser/quality/offline checks (local import, wrong format, repeated selection, clearing, privacy, comparison, mobile and keyboard), then verify release on current main after review. Owner can continue CP10 without waiting on missing photo evidence; stop at this checkpoint until next user action.

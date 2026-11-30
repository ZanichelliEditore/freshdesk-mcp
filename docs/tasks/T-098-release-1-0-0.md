# T-098 — 1.0.0: version, CHANGELOG, tag (owner pushes the tag)

- **Type:** build
- **Phase:** M4
- **Status:** done (2026-11-30)
- **Depends on:** T-093, T-094, T-097, T-102
- **Created:** 2026-11-26 (sized 2026-11-30, `/decompose M4` amendment)

## Goal
Version 1.0.0 released on npm and as a GitHub release carrying the
public `.mcpb` and its SHA-256.

## In scope
- `package.json`, lock and `manifest.json` at 1.0.0; `CHANGELOG.md`.
- The owner pushes the tag; the session watches the release run.

## Out of scope
- The internal bundle (T-104). OD-41 gates nothing (RFC decision 10).

## Spec sections to read
- SPEC.md §11

## Files expected to change
- `package.json`, `package-lock.json`, `manifest.json`, `CHANGELOG.md`

## Wireframes
`none`

## Acceptance
`python3 tools/checks/release_version.py v1.0.0` passes and the manifest
test passes at 1.0.0; `make quality` green; after the owner's tag the
release run is green and the GitHub release carries the `.mcpb` with its
SHA-256 in the notes (run URL in "Done").

---
*Filled at `/handoff`:*

## Done
- `cf0d4b4`: 1.0.0 in `package.json`, `package-lock.json`, `manifest.json`,
  `src/version.ts` and `test/server.test.ts` (the `--version` case; the
  0.3.1 release commit `b005bd0` touched the same set). CHANGELOG
  `Unreleased` became `1.0.0 (2026-11-30)` with the `.mcpb` and operator
  guide entries; the two "not for release before" notes dropped (T-087
  and OD-16 met).
- `499ca57`: review fix, the empty-optional-field and `add_note`
  public-note entries folded into their Added entries (neither was in a
  released version).
- `python3 tools/checks/release_version.py v1.0.0`: "tag v1.0.0 matches
  package.json version 1.0.0". `test/manifest.test.ts` "has package.json's
  version" passes at 1.0.0.
- Owner pushed `v1.0.0` on `499ca57`. Release run green, every job
  (quality x2, gitleaks, build, pack, publish, attach; dry-run skipped):
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46432487133.
  GitHub release `v1.0.0` carries `freshdesk-mcp.mcpb` (3109444 bytes),
  notes "freshdesk-mcp.mcpb SHA-256: d2459992...ca3a9"; downloaded and
  recomputed, equal. npm `@zanichelli/freshdesk-mcp@1.0.0` published with
  provenance (sigstore log index 4189458596); `npx ... @1.0.0 --version`
  from an empty directory prints `1.0.0`; dist-tag `latest: '1.0.0'`.
- `make quality` exit 0 on `499ca57`: "Test Files 62 passed (62)",
  "Tests 4961 passed (4961)"; `tools/checks` "Ran 159 tests", OK;
  gitleaks Passed. CI `quality.yml` green on `499ca57`:
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46430586720.

## Dead ends
none

## Open doubts
- `499ca57` (CHANGELOG wording only, no mechanism) had no scoped round
  (rule 9 takes one only for fixes that change a mechanism).

## Context pressure
low

## Next action
none (done).

# T-107 — 1.1.0: version, CHANGELOG, tag (owner pushes the tag)

- **Type:** build
- **Phase:** M4
- **Status:** done (2026-11-30)
- **Depends on:** T-106, T-101
- **Created:** 2026-11-30

## Goal
Version 1.1.0 released on npm and as a GitHub release carrying the
public `.mcpb` and its SHA-256.

## In scope
- `package.json`, lock, `manifest.json`, `src/version.ts` and
  `test/server.test.ts` (the `--version` case) at 1.1.0, as the 1.0.0
  release commit `cf0d4b4` did.
- `CHANGELOG.md`: `Unreleased` becomes `1.1.0 (<date>)`. Add an Added
  entry for T-106: `created` in ticket rows and ticket detail, before
  `updated`, `null` when `created_at` is absent or has no zone
  (`docs/tasks/T-106-created-in-rows.md`). Keep T-101's Changed entry.
- The owner pushes the tag; the session watches the release run.

## Out of scope
- Any code change.
- The internal bundle (T-108); T-099.
- `docs/HANDOFF.md`'s "now 1.0.0" in Known red: updated at `/handoff`,
  not in the release commit.

## Spec sections to read
- SPEC.md §11

## Files expected to change
- `package.json`, `package-lock.json`, `manifest.json`, `src/version.ts`,
  `test/server.test.ts`, `CHANGELOG.md`

## Wireframes
`none`

## Acceptance
`python3 tools/checks/release_version.py v1.1.0` passes;
`test/manifest.test.ts` "has package.json's version" passes at 1.1.0;
`test/server.test.ts`'s `--version` case expects `1.1.0`;
`package-lock.json`'s `version` and `packages[""].version` read `1.1.0`;
CHANGELOG's `1.1.0` section has an Added entry naming `created` and
keeps T-101's Changed entry; `make quality` green; after the owner's tag
the release run is green, the GitHub release carries
`freshdesk-mcp.mcpb` with its SHA-256 in the notes, npm
`@zanichelli/freshdesk-mcp@1.1.0` is published with provenance (run URL
in "Done"), and `npx @zanichelli/freshdesk-mcp@1.1.0 --version` from an
empty directory prints `1.1.0`. The registry is slow to show a new
version (`docs/journal.md`): wait for it before that check.

---
*Filled at `/handoff`:*

## Done
- `f2088dc`: 1.1.0 in `package.json`, `package-lock.json` (`version`
  and `packages[""].version`), `manifest.json`, `src/version.ts` and
  `test/server.test.ts` (the `--version` case), the same set as
  `cf0d4b4`. CHANGELOG `Unreleased` became `1.1.0 (2026-11-30)`: an
  Added entry for `created` (T-106), T-101's Changed entry kept.
- `python3 tools/checks/release_version.py v1.1.0`: "tag v1.1.0 matches
  package.json version 1.1.0". `test/manifest.test.ts`,
  `test/server.test.ts` and `test/package.test.ts`: 74 passed.
- `make quality` exit 0 on `f2088dc`: "Test Files 62 passed (62)",
  "Tests 4965 passed (4965)"; `tools/checks` "Ran 159 tests", OK;
  gitleaks Passed. CI `quality` green on `f2088dc`:
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46471648019.
- Owner pushed `v1.1.0` on `f2088dc`. Release run green (quality x2,
  gitleaks, build, pack, publish, attach; dry-run skipped):
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46471995652.
  GitHub release `v1.1.0` carries `freshdesk-mcp.mcpb`, notes
  "freshdesk-mcp.mcpb SHA-256: 64397005...b7455a".
- Not observed in session: `npm view @zanichelli/freshdesk-mcp@1.1.0`
  still answered E404 right after the `publish` job (registry lag, journal
  2026-11-30, T-098). The owner closed the task without the wait
  (2026-11-30) and checks the npm version, its provenance and
  `npx @zanichelli/freshdesk-mcp@1.1.0 --version` from an empty
  directory.

## Dead ends
none

## Open doubts
- Three acceptance lines not shown in session: npm 1.1.0 published,
  with provenance, and the `npx --version` check (owner checks them;
  task closed on the owner's word, 2026-11-30).
- The downloaded `.mcpb`'s SHA-256 was not recomputed against the notes
  (T-098 did; T-107's acceptance does not require it; T-108 does).

## Context pressure
low

## Next action
none (done).

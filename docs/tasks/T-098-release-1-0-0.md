# T-098 — 1.0.0: version, CHANGELOG, tag (owner pushes the tag)

- **Type:** build
- **Phase:** M4
- **Status:** todo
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
Commits and tests, not narration.

## Dead ends
none

## Open doubts
none

## Context pressure
low | ok | tight | overflowed — and, if tight or overflowed, how it should
have been split.

## Next action
Only if the status is still `doing`: the exact first step for the next
session.

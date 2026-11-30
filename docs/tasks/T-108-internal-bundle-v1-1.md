# T-108 — Build the internal bundle from the v1.1.0 release (owner action)

- **Type:** spike
- **Phase:** M4
- **Status:** todo
- **Depends on:** T-107, T-103, T-096
- **Created:** 2026-11-30

## Goal
The internal bundle for v1.1.0 exists outside any git tree, derived from
the released public bundle with the team config added.

## In scope
- The owner runs `make mcpb-internal TAG=v1.1.0 TEAM_CONFIG=<path>
  OUT=<file.mcpb>` (`OUT` is required and outside any git tree; the
  team config's path from T-096, never written in a tracked file).
- Its SHA-256 goes to the internal page, not to the repo.

## Out of scope
- Handing the bundle to operators (owner, outside the RFC).

## Spec sections to read
- SPEC.md §10

## Files expected to change
- this task file only

## Wireframes
`none`

## Acceptance
"Done" holds a dated line: the release SHA-256 check passed; the bundle
differs from the released one only by a rewritten `manifest.json` and an
added team config (entries' CRCs compared); the bundle was written
outside any git tree; its SHA-256 recorded internally (place
by slug); no account value tracked; `make quality` green.

---
*Filled at `/handoff`:*

## Done

## Dead ends
none

## Open doubts
none

## Context pressure

## Next action

# T-103 — `make mcpb-internal TAG=`: download, check, repack

- **Type:** build
- **Phase:** M4
- **Status:** todo
- **Depends on:** T-095, T-094
- **Created:** 2026-11-30

## Goal
`make mcpb-internal TAG=v<x.y.z> TEAM_CONFIG=<path>` derives the
internal bundle from the released public bundle of that tag (RFC
`2026-11-27-mcpb-bundle` decision 6).

## In scope
- Download the tag's public bundle from the GitHub release; check its
  SHA-256 against the release notes; refuse on mismatch.
- After T-095's checks: unpack, add the file as `team-config.json`, set
  `FRESHDESK_MCP_CONFIG` to `${__dirname}/team-config.json`, remove the
  team-file field, repack with the locked `mcpb`.
- Staging and output only outside any git working tree, same refusal as
  T-095.
- Tests use a fake release (local fixture), never the network.

## Out of scope
- The real run on v1.0.0 (T-104). Distribution (owner, outside the RFC).

## Spec sections to read
- SPEC.md §10

## Files expected to change
- `scripts/mcpb-internal/*.ts`
- `Makefile`
- `test/mcpb-internal*.test.ts`

## Wireframes
`none`

## Acceptance
Tests with a fake release: a SHA-256 mismatch refuses; the repacked
manifest has `FRESHDESK_MCP_CONFIG` = `${__dirname}/team-config.json`
and no team-file field, so the form asks domain and key only; staging
or output inside a git tree refuses; `make help` lists the target;
`make quality` green.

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

# T-103 — `make mcpb-internal TAG=`: download, check, repack

- **Type:** build
- **Phase:** M4
- **Status:** doing (2026-11-30)
- **Depends on:** T-095, T-094, T-102
- **Created:** 2026-11-30

## Goal
`make mcpb-internal TAG=v<x.y.z> TEAM_CONFIG=<path>` derives the
internal bundle from the released public bundle of that tag (RFC
`2026-11-27-mcpb-bundle` decision 6).

## In scope
- Download the tag's public bundle from the GitHub release; before any
  unpacking, check its
  SHA-256 against the release notes; refuse on mismatch.
- After T-095's checks: unpack, add the file as `team-config.json`, set
  `FRESHDESK_MCP_CONFIG` to `${__dirname}/team-config.json`, remove the
  team-file field, repack with the locked `mcpb`.
- Staging and output only outside any git working tree, same refusal as
  T-095.
- `TAG` checked against `^v\d+\.\d+\.\d+$` before any URL, path or
  command is built from it.
- Unpacking refuses an entry with `../`, an absolute path or a symlink
  (name the unpacker used).
- T-095's checks run in the `TAG=` path, and on the staged
  `team-config.json` (the bytes packed), not only on the source path.
- The `FRESHDESK_MCP_CONFIG` value follows T-102's `${__dirname}`
  result (the fallback row's form if it did not expand).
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
Tests with a fake release refuse: a SHA-256 mismatch; release notes
with no or a malformed SHA-256; a `TAG` not matching
`^v\d+\.\d+\.\d+$`; a zip entry with `../`, an absolute path or a
symlink; an in-tree or invalid `TEAM_CONFIG` through `make
mcpb-internal TAG=`; staging or output inside a git tree, also through
a symlinked parent, a path not yet existing (resolved through its
nearest existing parent), or a git error. The repacked manifest has
`FRESHDESK_MCP_CONFIG` as T-102 found it works and no team-file field,
so the form asks domain and key only; the validated file is the staged
copy; `make help` lists the target;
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

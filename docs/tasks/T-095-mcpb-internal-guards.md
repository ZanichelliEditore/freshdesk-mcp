# T-095 — `make mcpb-internal`: the refusals

- **Type:** build
- **Phase:** M4
- **Status:** doing (2026-11-30)
- **Depends on:** T-092
- **Created:** 2026-11-26 (sized 2026-11-30, `/decompose M4` amendment)

## Goal
The checks of the internal-bundle script, tested, before it touches any
bundle (RFC `2026-11-27-mcpb-bundle` decisions 6 to 8): the team config
is refused when it is inside a git working tree, invalid, or enables
toolsets outside a tracked list.

## In scope
- A TypeScript script under `scripts/mcpb-internal/` (owner, 2026-11-30),
  built like `make smoke` (`tsconfig.smoke.json` or a sibling), so it
  validates with the server's own schema.
- `TEAM_CONFIG`'s real path (symlinks followed) refused inside any git
  working tree; only git's "not a git repository" counts as outside;
  any other git error (git missing, `safe.directory`, `GIT_DIR` or
  `GIT_WORK_TREE` set) refuses.
- The file validated with the server's schema; refused on error.
- `toolsets` outside a tracked list refused; the list holds `core`,
  `write`, `send` (OD-40).

## Out of scope
- Download, hash check, repack, output location: T-103.
- The real run: T-104.

## Spec sections to read
- SPEC.md §10
- SPEC.md §12

## Files expected to change
- `scripts/mcpb-internal/*.ts` (new)
- the tracked toolsets list (new)
- `tsconfig.smoke.json` (or a sibling), `Makefile`
- `test/mcpb-internal*.test.ts` (new)

## Wireframes
`none`

## Acceptance
Tests refuse: a path inside a git working tree, also through a symlink;
each git error other than "not a git repository"; a file the server's
schema rejects; a `toolsets` entry outside the tracked list, tested with a narrower
list injected (e.g. `["core"]` against `toolsets: ["send"]`), since the
schema already refuses any name outside the three; a valid
file outside any git tree passes; `make quality` green.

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

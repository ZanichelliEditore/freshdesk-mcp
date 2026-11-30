# T-104 — Build the internal bundle from the v1.0.0 release (owner action)

- **Type:** spike
- **Phase:** M4
- **Status:** done (2026-11-30)
- **Depends on:** T-098, T-103, T-096
- **Created:** 2026-11-30

## Goal
The internal bundle for v1.0.0 exists outside any git tree, derived from
the released public bundle with the team config added.

## In scope
- The owner runs `make mcpb-internal TAG=v1.0.0 TEAM_CONFIG=<path>`
  (path from T-096, never written in a tracked file).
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
was written outside any git tree; its SHA-256 recorded internally (place
by slug); no account value tracked; `make quality` green.

---
*Filled at `/handoff`:*

## Done
- 2026-11-30: the owner built the bundle (15:40 +01:00) before the session, with
  `make mcpb-internal TAG=v1.0.0` and the team config of slug
  `maintainer-app-support`; its release SHA-256 check passed (owner,
  2026-11-30: the run was not shown to the session). Checked by the
  session, read-only:
  - release SHA-256: the v1.0.0 asset `freshdesk-mcp.mcpb` re-downloaded,
    `d2459992...ca3a9`, equal to the release notes: yes;
  - derived from it: the internal bundle's 1037 public entries equal by CRC,
    `manifest.json` rewritten (`FRESHDESK_MCP_CONFIG` =
    `${__dirname}/team-config.json`, the `team_config` user field dropped,
    `args` the same value reformatted; nothing else in it differs),
    `team-config.json` added, nothing else: yes;
  - baked config byte-equal to `maintainer-app-support` (and to
    `maintainer-documents-backup`): yes;
  - written outside any git tree: yes;
  - its SHA-256 recorded internally, slug `internal-bundle-v1.0.0` in the
    gitignored `docs/private/account-facts.md`, not in the repo: yes;
  - no account value tracked: yes (this file and `PLAN.md` only, slugs);
  - `make quality` green on `8e461f8`'s tree: yes (Vitest "Tests 4961
    passed (4961)", `tools/checks` "Ran 159 tests", OK).

## Dead ends
none

## Open doubts
none

## Context pressure
low

## Next action
Only if the status is still `doing`: the exact first step for the next
session.

# T-096 — Zanichelli team config in its internal place (owner action)

- **Type:** spike
- **Phase:** M4
- **Status:** todo
- **Depends on:** T-090
- **Created:** 2026-11-26 (sized 2026-11-30, `/decompose M4` amendment)

## Goal
The team config exists on the maintainer's machine, outside any git
working tree, enabling all three toolsets, and the server starts on it
(RFC `2026-11-27-mcpb-bundle` decisions 7 and 8).

## In scope
- The owner places the file outside any git working tree (OD-39), with
  `toolsets` `core`, `write`, `send` (OD-40), and a backup.
- The owner runs `make smoke` with `FRESHDESK_MCP_CONFIG` on it.

## Out of scope
- Any tracked copy of the file or its values (AGENTS.md rule 2). The
  place is named by slug only.

## Spec sections to read
- SPEC.md §10
- SPEC.md §12

## Files expected to change
- this task file only

## Wireframes
`none`

## Acceptance
"Done" holds a dated line: `make smoke` passed with `FRESHDESK_MCP_CONFIG`
on the file outside any git tree, `toolsets` all three; place named by
slug; `make quality` green.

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

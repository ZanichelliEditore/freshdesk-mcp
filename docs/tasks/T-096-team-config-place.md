# T-096 — Zanichelli team config in its internal place (owner action)

- **Type:** spike
- **Phase:** M4
- **Status:** doing (2026-11-30)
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
- 2026-11-30: `make smoke` passed (`smoke: ok`; ticket_fields, agents,
  groups accepted) with `FRESHDESK_MCP_CONFIG` on the team file at
  `maintainer-app-support`, outside any git working tree (`git -C`
  `rev-parse` refused for it and its backup; global `core.worktree` and
  `core.bare` unset). `toolsets` `core`, `write`, `send`. Backup at
  `maintainer-documents-backup`, byte-identical. Slugs mapped in
  `docs/private/account-facts.md` (gitignored).
- 2026-11-30: `make mcpb-internal TEAM_CONFIG=<the file>`:
  `TEAM_CONFIG passes`.
- The file was drafted in this session from one GET of `ticket_fields`
  (owner's choice, 2026-11-30: account labels in the session transcript,
  none in git): meanings for 12 fields, 2 internal-id fields `hidden`,
  default `uncategorised` rule, a one-domain `forward_allow_list`, default
  limits. Owner confirmed each inferred meaning.

## Dead ends
none

## Open doubts
- One top-level product of the nested category field has no lower
  levels, so its tickets are always uncategorised (the last level is
  checked). Config cannot avoid it; accepted by the owner 2026-11-30.
  The fix is in Freshdesk (add levels), not here.
- One custom checkbox is left out of `fields`: its meaning is unknown
  (owner, 2026-11-30).

## Context pressure
low | ok | tight | overflowed — and, if tight or overflowed, how it should
have been split.

## Next action
Only if the status is still `doing`: the exact first step for the next
session.

# T-097 — Italian operator guide

- **Type:** build
- **Phase:** M4
- **Status:** doing (2026-11-30)
- **Depends on:** T-102
- **Created:** 2026-11-26 (sized 2026-11-30, `/decompose M4` amendment)

## Goal
`docs/guida-operatore.md`, in Italian, generic (no domain, allow-list,
field meaning or internal place), tells an operator how to install the
bundle, get the API key and use the tools, `send` included from the
first install (RFC `2026-11-27-mcpb-bundle` decisions 4, 8, 9, 11).

## In scope
- Install by double-click; only from the release page or the internal
  place; what Desktop shows for an unsigned bundle, from T-102.
- Getting the Freshdesk API key; where it is kept only as T-102 found.
- Every tool of `core`, `write` and `send`; never "consenti sempre" for
  a `send` tool.

## Out of scope
- The internal page with the domain and the bundle's place (owner).

## Split point
Install, key and warning first; tools second.

## Spec sections to read
- SPEC.md §11
- SPEC.md §13

## Files expected to change
- `docs/guida-operatore.md` (new)
- `test/guida-operatore.test.ts` (new)

## Wireframes
`none`

## Acceptance
`test/guida-operatore.test.ts`: every registered tool of `core`, `write`
and `send` is named in the guide; the "consenti sempre" rule for `send`
is present; the unsigned-bundle text matches T-102's result; the guide
names no domain, allow-list, field meaning or internal place; the
`account-patterns` hook passes; `make quality` green.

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

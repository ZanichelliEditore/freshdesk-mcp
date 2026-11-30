# T-099 — M4 acceptance: an operator installs on a clean machine (owner and an operator)

- **Type:** spike
- **Phase:** M4
- **Status:** proposed (2026-11-30): parked by the owner, not needed now; to be taken when an operator is at hand. No session takes it until the owner sets it back to `todo`.
- **Depends on:** T-104, T-097, T-102
- **Created:** 2026-11-26 (sized 2026-11-30, `/decompose M4` amendment)

## Goal
M4's Done-when, shown: an operator installs on a clean machine without a
terminal (SPEC §13).

## In scope
- An operator, following `docs/guida-operatore.md` and the internal
  page, installs the internal bundle; the owner records the lines.
- The DPO precondition is met (2026-11-23, RFC decision 10).

## Out of scope
- Any code change. A failure becomes a `proposed` row.

## Spec sections to read
- SPEC.md §13

## Files expected to change
- this task file only

## Wireframes
`none`

## Acceptance
"Done" lists dated yes lines: no terminal opened and no Node installed;
double-click install; only domain and key typed; the tools listed; one
`core` read worked; the key's storage as T-102 found it; no account
value tracked; `make quality` green.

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

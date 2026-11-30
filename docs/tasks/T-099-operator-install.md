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
- Not run: parked by the owner (2026-11-30), no operator at hand.
  Status `proposed (2026-11-30)`, commit `2a8db30`; the PLAN note under
  M4's order line records it. No acceptance line is met; M4's Done-when
  is not demonstrated.
- `make quality` exit 0 on `2a8db30`'s tree: Vitest "Test Files 62
  passed (62)", "Tests 4961 passed (4961)"; `tools/checks` "Ran 159
  tests", OK; gitleaks Passed.

## Dead ends
none

## Open doubts
- `proposed` is used for a sized row with a task file, which PLAN.md's
  status rule does not describe (code-reviewer, 2026-11-30): the owner
  may add a parked case to the rule at the next `/decompose`.

## Context pressure
low

## Next action
When the owner sets the row back to `todo`: `/pickup`, then the install
with an operator, recording the acceptance lines here.

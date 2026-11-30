# T-097 — Italian operator guide

- **Type:** build
- **Phase:** M4
- **Status:** done (2026-11-30)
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
- Guide and test: `3c79f97`. `docs/guida-operatore.md`;
  `test/guida-operatore.test.ts`:
  - `names, in code, every tool of core, write and send`: names from a
    real server with all three toolsets (22 tools), not a fixed list.
  - `says never «Consenti sempre», in a paragraph that names every send
    and write tool`.
  - `quotes the unsigned-bundle warning exactly as T-102 recorded it`:
    the quote is read from T-102's task file.
  - `names no %s` (five shapes: Freshdesk domain, address or `@domain`,
    `cf_` field, path or UNC, link) and a self-test of each shape.
- Mutations, 2026-11-30: each of eight edits to the guide (a tool name
  dropped, "mai" dropped, the warning altered, a domain, an email, an
  `@domain`, a link, a UNC path added) failed exactly one test; after
  the widening, dropping `categorize_tickets` from the rule failed one.
- Full-round fixes: `4e97772`; parked items: `4e97772`, `4addc15`.
- Owner decision, 2026-11-30: the never-"Consenti sempre" rule covers
  the four `write` tools too (wider than this file's In scope and
  Acceptance, which name `send` only): `812dcf8`, guide §6, SPEC §9
  and §11 lines, the rule test above.
- `account-patterns` hook: passed on every commit (pre-commit output).
- `make quality` exit 0 on `812dcf8`, 2026-11-30: Vitest "Test Files
  61 passed (61)", "Tests 4894 passed (4894)"; `tools/checks` "Ran 159
  tests", OK; gitleaks Passed.

## Dead ends
- A test sample was flagged by `account-patterns` (2026-11-30); replaced
  with `example.com` / `cf_sample_field` samples. The organisation-name
  check was dropped from the test: its sample would itself be the value
  the hook refuses, and splitting the string to dodge the hook was not
  done.

## Open doubts
- Desktop UI in the guide (two dialogs, Disabled, Configure, Settings →
  Customize → Connectors) is as of Desktop `7.37095.0`, macOS; the
  permission button's label ("Always allow" / «Consenti sempre») was not
  seen in T-102.
- Freshdesk's API-key steps cut to "impostazioni del tuo profilo":
  nothing in the repo records the exact UI.
- `docs/guida-operatore.md` says the internal bundle's form has no
  "Team config file" field: true only once T-103 removes it (RFC
  decision 6). T-103 should check that sentence.
- The write tools' own descriptions and README still say the rule for
  `send` only: proposed T-105.

## Context pressure
ok

## Next action
none (done).

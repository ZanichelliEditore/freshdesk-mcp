# T-093 — Unset `user_config` reaches the server as unset

- **Type:** build
- **Phase:** M4
- **Status:** done (2026-11-30)
- **Depends on:** T-090
- **Created:** 2026-11-26 (sized 2026-11-30, `/decompose M4` amendment)

## Goal
An optional `user_config` field left empty in Claude Desktop arrives as
the literal `${user_config.<name>}` (T-091). The server takes that exact
literal as unset for `FRESHDESK_MCP_CONFIG` and `FRESHDESK_EXPORT_DIR`
only, so an install with either field empty starts (RFC
`2026-11-27-mcpb-bundle` decision 1).

## In scope
- A failing test first, then the fix in `src/config.ts`.
- Exact match only: the whole value equal to `${user_config.<that
  variable's own field name>}`, field names as RFC decision 1's table.
- These stay as today: the other variable's placeholder; a literal
  `${__dirname}/team-config.json` (a path, ENOENT `ConfigError`); the
  placeholder with text around it; a placeholder in `FRESHDESK_DOMAIN`
  or `FRESHDESK_API_KEY` (an error).

## Out of scope
- The tie between these field names and the manifest's: T-092's test.
- Whether a manifest `default: ""` avoids the placeholder: dropped by
  the owner (2026-11-30), logged in `docs/improvements.md`.
- `--export-dir` / `parseCliArgs` (the manifest passes no `args`).
- The `${__dirname}` fallback (resolve a relative path): only if T-102
  finds Desktop does not expand it, as its own row before T-103 and T-098.

## Spec sections to read
- SPEC.md §10

## Files expected to change
- `src/config.ts`
- `test/config.test.ts` (or the existing config test file)

## Wireframes
`none`

## Acceptance
The two unset cases fail before the fix and pass after: each of the two
variables holding exactly its own placeholder loads as unset. Regression
guards, passing before and after: the other
variable's placeholder, `${__dirname}/team-config.json`, a placeholder
with surrounding text, and a placeholder in DOMAIN or API_KEY keep
today's error or path; `make quality` green.

---
*Filled at `/handoff`:*

## Done
- `eba0f0c`: `src/config.ts` `optional(value, field)`: `FRESHDESK_MCP_CONFIG`
  equal to exactly `${user_config.team_config}` and `FRESHDESK_EXPORT_DIR`
  equal to exactly `${user_config.export_dir}` load as unset. Field keys
  chosen by the owner on 2026-11-30 (decision 1's table names no keys);
  T-092's manifest must use them.
- `test/config.test.ts` `describe("an unset .mcpb user_config placeholder
  (T-093)")`: the two unset cases failed before the fix (2 failed, 11
  passed, run in session) and pass after; guards: the other variable's
  placeholder, `${__dirname}/team-config.json`, text before and after, a
  different field name (ENOENT for the team file, kept as set for the
  export directory), `--export-dir` with the placeholder kept, a
  placeholder in `FRESHDESK_DOMAIN` / `FRESHDESK_API_KEY` kept as the value.
  That last guard shows "never unset"; their error comes later, from the
  HTTP client's host rule (domain) or Freshdesk (key), not `loadConfig`.
- `docs/architecture/overview.md` `src/config.ts` entry names the two
  placeholders (handoff commit).

## Dead ends
none

## Open doubts
- The keys `team_config` and `export_dir` are written nowhere but
  `src/config.ts`, its test and this file until T-092's manifest and its
  test tie them; a mismatch fails closed (ENOENT), not open.

## Context pressure
low

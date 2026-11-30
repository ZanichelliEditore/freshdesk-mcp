# T-102 — Real-bundle Desktop check and `sensitive` recheck (owner installs)

- **Type:** spike
- **Phase:** M4
- **Status:** todo
- **Depends on:** T-092
- **Created:** 2026-11-30

## Goal
Facts about the real bundle on Claude Desktop that gate T-097, T-098
and T-099 (RFC `2026-11-27-mcpb-bundle` decisions 3, 4, 6, 11): it
starts on Desktop's Node, the key is not kept in clear, `${__dirname}`
expands, and what an unsigned bundle shows.

## In scope
- The session builds the bundle with `make mcpb` and gives the owner
  exact steps; the owner installs by double-click.
- Desktop and OS version; `process.versions.electron` present and the
  Node version (a start on the machine's own Node must not pass
  unnoticed); one `core` read answered.
- `sensitive` recheck (T-091 "Open doubts"): a dummy key typed in the
  form only, never in the manifest; no `--exclude`; `grep -c` counts
  over Desktop's support and log folders, the installed `manifest.json`
  included.
- `${__dirname}`: a local variant (scratchpad, nothing tracked) whose
  manifest sets `FRESHDESK_MCP_CONFIG` to
  `${__dirname}/team-config.json` with a synthetic team file enabling
  `write`; yes if `write` tools are listed.
- What Desktop shows for an unsigned bundle (text or screenshot, for
  T-097).
- One `core` read on the real account: the call only, no value recorded.

## Out of scope
- Any tracked change except this task file's results.
- Fixing a `${__dirname}` failure: a new row before T-098 (resolve a
  relative `FRESHDESK_MCP_CONFIG` against the entry point).

## Stop rule
If the key is found in clear, M4 stops: the owner decides (RFC decision
11). Rows T-097 and T-099 do not start.

## Spec sections to read
- SPEC.md §10
- SPEC.md §13

## Files expected to change
- this task file only; SPEC.md §10's key line once the recheck is done

## Wireframes
`none`

## Acceptance
"Done" holds dated yes/no lines: Desktop and OS version; Electron
present and Node version; one `core` read answered; the dummy key's
`grep -c` counts (no exclusion); `${__dirname}` expanded (yes/no);
unsigned-bundle warning text; no account value tracked; `make quality`
green.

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

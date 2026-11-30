# T-092 — `manifest.json`, the `@anthropic-ai/mcpb` pin, `make mcpb` (public bundle)

- **Type:** build
- **Phase:** M4
- **Status:** doing (2026-11-30)
- **Depends on:** T-093
- **Created:** 2026-11-26 (sized 2026-11-30, `/decompose M4` amendment)

## Goal
The repo builds the public `.mcpb` locally with one command, from a
tracked `manifest.json` and an exactly pinned `@anthropic-ai/mcpb`
devDependency (RFC `2026-11-27-mcpb-bundle` decisions 1 to 3).

## In scope
- `@anthropic-ai/mcpb` as an exact-pinned devDependency (accepted by the
  RFC, decision 2; no further RFC needed), locked.
- `manifest.json`: `user_config` as RFC decision 1's table, every field
  passed as env, `args` empty, key `sensitive: true`, no
  `FRESHDESK_HOST_OVERRIDE`, no `compatibility.runtimes.node`
  (decision 3), version equal to `package.json`'s.
- `make mcpb`: staging directory with `manifest.json`, `dist/` and an
  `npm ci --omit=dev` tree; `mcpb pack` from the locked binary; output
  gitignored; listed in `make help`.

## Out of scope
- The Desktop install, the `sensitive` recheck, `${__dirname}`: T-102.
- `release.yml`: T-094. The internal bundle: T-095, T-103.

## Split point
Manifest, pin and manifest test first (one commit, `make quality`
green); the `make mcpb` target second.

## Spec sections to read
- SPEC.md §10
- SPEC.md §11

## Files expected to change
- `package.json`, `package-lock.json`
- `manifest.json` (new)
- `Makefile`, `.gitignore`
- `test/manifest.test.ts` (new)

## Wireframes
`none`

## Acceptance
`test/manifest.test.ts` asserts: manifest version equals `package.json`'s;
the key field is `sensitive`; every field goes by env and `args` is
empty; the `env` values of the two optional fields equal the
placeholders `src/config.ts` takes as unset (T-093); no `FRESHDESK_HOST_OVERRIDE`; no `compatibility.runtimes.node`;
no account value. `make mcpb` writes a bundle whose listing holds only
`manifest.json`, `dist/` and production `node_modules` (no
devDependency); `make help` lists it; `make quality` green.

*Owner's answers (2026-11-30):*
- "`args` is empty" reads as RFC decision 1's "no `user_config` in
  `args`": `args` is exactly `["${__dirname}/dist/cli.js"]`, the entry
  point, which Desktop needs to start the server. T-102's install shows
  Desktop expands it.
- `@anthropic-ai/mcpb@2.1.2` (latest) fails CI's `npm audit
  --audit-level=high`: its `zod` 3.25.76 (GHSA-mrhx-c7xc-m3w5, no fixed
  3.x) and `tmp` 0.0.33 (GHSA-ph9p-34f9-6g65). `package.json`
  `overrides` force mcpb's `zod` to 4.6.7 and `tmp` to 0.2.7; `make mcpb`
  must show packing still works.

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

# T-092 — `manifest.json`, the `@anthropic-ai/mcpb` pin, `make mcpb` (public bundle)

- **Type:** build
- **Phase:** M4
- **Status:** done (2026-11-30)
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
  `overrides` force mcpb's `zod` to the root's (`$zod`, `^4.2`, 4.6.7 in
  the lock; `4.6.7` exact until `b9261df`) and `tmp` to 0.2.7; `make mcpb`
  must show packing still works.

---
*Filled at `/handoff`:*

## Done
- `4a63323`: `@anthropic-ai/mcpb` `2.1.2` exact, `overrides` for its
  `zod` and `tmp` (`npm audit --audit-level=high`: 0 vulnerabilities);
  `manifest.json` (v0.2); `test/manifest.test.ts` (7 tests, each assertion
  seen failing on a mutated manifest), e.g.
  `test/manifest.test.ts::gives the optional fields the placeholders src/config.ts takes as unset`.
- `9247f26`: `make mcpb` (in `make help`), `build/` gitignored,
  `tools/checks/mcpb_listing.py` run by the target,
  `tools/checks/test_mcpb_listing.py`.
- `b9261df`: review fixes: bins from `node_modules/.bin` (a removed
  `mcpb` bin stops make with Error 127); the listing check refuses
  symlinks, non-plain names and a nested `node_modules/` not in the lock
  (`test_mcpb_listing.py::McpbListing::test_symlink_fails`,
  `::test_names_that_are_not_plain_relative_paths_fail`,
  `::test_nested_node_modules_not_in_the_lock_fails`, 7 subtests seen
  failing on `9247f26`'s script); `zod` override `$zod`.
- `make mcpb` at `b9261df`: `bundle ok: manifest.json, dist/, 4
  production packages`, 3.0 MB, 1037 files (mcpb's default ignores drop
  only `.d.ts` and `.map`). Unpacked under the scratchpad and run on Node
  `v22.23.5` with the two placeholders: `--version` `0.3.1`,
  `initialize` answered, `tools/list` 15 tools.

## Dead ends
- `npm exec --no -- mcpb` instead of `npx`: still sends `GET
  registry.npmjs.org/mcpb` when the bin is missing (404 there today), so
  it does not keep the build off the registry.

## Open doubts
- mcpb 2.1.2 runs on zod 4 through the override; only `validate` (one
  good, one bad manifest) and `pack` were exercised. T-102's real install
  is the first end-to-end use.
- `args` = `${__dirname}/dist/cli.js`: Desktop's expansion of it in
  `args` is unmeasured until T-102.
- PLAN's T-092 row still reads "`args` empty"; the owner's reading is in
  this file (row wording is `/decompose`'s).

## Context pressure
ok

## Next action
none

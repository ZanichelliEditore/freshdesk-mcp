# T-103 — `make mcpb-internal TAG=`: download, check, repack

- **Type:** build
- **Phase:** M4
- **Status:** done (2026-11-30)
- **Depends on:** T-095, T-094, T-102
- **Created:** 2026-11-30

## Goal
`make mcpb-internal TAG=v<x.y.z> TEAM_CONFIG=<path>` derives the
internal bundle from the released public bundle of that tag (RFC
`2026-11-27-mcpb-bundle` decision 6).

## In scope
- Download the tag's public bundle from the GitHub release; before any
  unpacking, check its
  SHA-256 against the release notes; refuse on mismatch.
- After T-095's checks: unpack, add the file as `team-config.json`, set
  `FRESHDESK_MCP_CONFIG` to `${__dirname}/team-config.json`, remove the
  team-file field, repack with the locked `mcpb`.
- Staging and output only outside any git working tree, same refusal as
  T-095.
- `TAG` checked against `^v\d+\.\d+\.\d+$` before any URL, path or
  command is built from it.
- Unpacking refuses an entry with `../`, an absolute path or a symlink
  (name the unpacker used).
- T-095's checks run in the `TAG=` path, and on the staged
  `team-config.json` (the bytes packed), not only on the source path.
- The `FRESHDESK_MCP_CONFIG` value follows T-102's `${__dirname}`
  result (the fallback row's form if it did not expand).
- Tests use a fake release (local fixture), never the network.

## Out of scope
- The real run on v1.0.0 (T-104). Distribution (owner, outside the RFC).

## Spec sections to read
- SPEC.md §10

## Files expected to change
- `scripts/mcpb-internal/*.ts`
- `Makefile`
- `test/mcpb-internal*.test.ts`

## Wireframes
`none`

## Acceptance
Tests with a fake release refuse: a SHA-256 mismatch; release notes
with no or a malformed SHA-256; a `TAG` not matching
`^v\d+\.\d+\.\d+$`; a zip entry with `../`, an absolute path or a
symlink; an in-tree or invalid `TEAM_CONFIG` through `make
mcpb-internal TAG=`; staging or output inside a git tree, also through
a symlinked parent, a path not yet existing (resolved through its
nearest existing parent), or a git error. The repacked manifest has
`FRESHDESK_MCP_CONFIG` as T-102 found it works and no team-file field,
so the form asks domain and key only; the validated file is the staged
copy; `make help` lists the target;
`make quality` green.

---
*Filled at `/handoff`:*

## Done
- Commits: `f83ae78` (work), `ef86195` (full-round fixes), `1ecbb49`
  (scoped-round fix, unreviewed: see Open doubts). Started from `49e1e23`.
- `make mcpb-internal TAG=v<x.y.z> TEAM_CONFIG=<path> OUT=<file.mcpb>`:
  `scripts/mcpb-internal/build.ts` (order in its header), `release.ts`
  (TAG, notes line `freshdesk-mcp.mcpb SHA-256: <hex>`), `zip.ts`
  (central-directory refusals, unpacker: mcpb's `unpackExtension`,
  fflate `unzipSync`), `guards.ts` `checkPathOutsideGit`; network only in
  `cli.ts`. Without TAG: T-095's check-only path, unchanged.
- Tests, `test/mcpb-internal-build.test.ts`, per acceptance line:
  - SHA-256 mismatch: "refuses a bundle whose SHA-256 differs from the
    notes'"; hash before entries: "checks the hash before reading any
    entry".
  - notes with no or a malformed SHA-256: "the release notes' SHA-256"
    `it.each` blocks, "refuses two lines", and the two build-level tests.
  - TAG: `describe("TAG")`, incl. "refuses a bad TAG before the release
    is asked anything".
  - zip entries `../`, absolute, symlink (and drive letter, backslash,
    directory, empty segment, duplicate): "refuses %s, after the hash
    passed".
  - in-tree or invalid TEAM_CONFIG through the TAG path: `describe("TEAM_CONFIG
    through the TAG path ...")`, each asserting the release is never asked.
  - staging or output in a git tree, symlinked parent, not-yet-existing
    path, git error, dangling symlink, `..` taken as text:
    `describe("OUT and staging outside any git working tree")`.
  - the validated file is the staged copy: "validates the staged copy, the
    file packed: the last schema check runs on staging's team-config.json".
  - manifest `FRESHDESK_MCP_CONFIG` = `${__dirname}/team-config.json`
    (T-102: expanded), no `team_config`, only `domain` and `api_key`
    required, OUT 0600, staging removed: "a build that passes".
  - no OUT left: "refuses, and leaves no OUT, when mcpb's pack drops a
    public entry", "leaves no OUT when mcpb's pack writes part of it and
    then fails".
- Mutations, each failing ≥1 test: symlink, `..`, absolute checks; hash
  check; source and staged schema checks; OUT and staging git checks;
  `team_config` removal; two-line notes; unanchored TAG; dangling
  symlink; `resolve(OUT)`; OUT removal; chmod; repack entry comparison;
  pack outside the cleanup try.
- By hand through `make`: no TAG prints "TEAM_CONFIG passes"; `TAG='v1.0;id'`,
  in-tree TEAM_CONFIG (`package.json`) and OUT under `build/` refused
  before any network; `TAG=v0.0.1` refused with GitHub's 404, no OUT, no
  staging left. No release exists yet, so no real download was run.
- `make help` lists the target. `make quality` exit 0 on `1ecbb49`:
  "Test Files 62 passed (62)", "Tests 4961 passed (4961)"; `tools/checks`
  "Ran 159 tests", OK; gitleaks Passed.

## Dead ends
- First review dispatch with a bare `git diff` file: `compliance-reviewer`
  refused it ("task file not found"); the other two were stopped before
  reporting and all three dispatched again with the framed diff file.

## Open doubts
- `1ecbb49` (pack moved inside the cleanup try) was not reviewed: rule 9
  caps at two rounds; the owner chose `/handoff` (2026-11-30).
- "Through `make mcpb-internal TAG=`" is tested at `buildInternal` with
  TAG set (no test spawns make, so a broken guard cannot reach GitHub),
  plus by-hand `make` runs above.
- `OUT=` is a new required variable with TAG; the task named only TAG and
  TEAM_CONFIG.
- For T-104: a signed public bundle would be refused (the signature is
  bytes after the zip's end record); 1.0.0 is unsigned (RFC decision 4).
- Parked (`docs/improvements.md`): download size limit; OUT readable at
  the umask mode until chmod, chmod follows a swapped symlink (pack into
  staging, then `wx` 0600 copy); two doc nits.
- Test nit: "refuses an OUT when git cannot say" picks the failing git
  call by `cwd.endsWith(<dir name>)`, which a longer `dNNN` name could
  also match; harmless today, not changed after the reviews.

## Context pressure
ok

## Next action
none (done)

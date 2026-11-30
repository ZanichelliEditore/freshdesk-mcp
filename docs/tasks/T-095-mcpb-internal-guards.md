# T-095 — `make mcpb-internal`: the refusals

- **Type:** build
- **Phase:** M4
- **Status:** done (2026-11-30)
- **Depends on:** T-092
- **Created:** 2026-11-26 (sized 2026-11-30, `/decompose M4` amendment)

## Goal
The checks of the internal-bundle script, tested, before it touches any
bundle (RFC `2026-11-27-mcpb-bundle` decisions 6 to 8): the team config
is refused when it is inside a git working tree, invalid, or enables
toolsets outside a tracked list.

## In scope
- A TypeScript script under `scripts/mcpb-internal/` (owner, 2026-11-30),
  built like `make smoke` (`tsconfig.smoke.json` or a sibling), so it
  validates with the server's own schema.
- `TEAM_CONFIG`'s real path (symlinks followed) refused inside any git
  working tree; only git's "not a git repository" counts as outside;
  any other git error (git missing, `safe.directory`, `GIT_DIR` or
  `GIT_WORK_TREE` set) refuses.
- The file validated with the server's schema; refused on error.
- `toolsets` outside a tracked list refused; the list holds `core`,
  `write`, `send` (OD-40).

## Out of scope
- Download, hash check, repack, output location: T-103.
- The real run: T-104.

## Spec sections to read
- SPEC.md §10
- SPEC.md §12

## Files expected to change
- `scripts/mcpb-internal/*.ts` (new)
- the tracked toolsets list (new)
- `tsconfig.smoke.json` (or a sibling), `Makefile`
- `test/mcpb-internal*.test.ts` (new)

## Wireframes
`none`

## Acceptance
Tests refuse: a path inside a git working tree, also through a symlink;
each git error other than "not a git repository"; a file the server's
schema rejects; a `toolsets` entry outside the tracked list, tested with a narrower
list injected (e.g. `["core"]` against `toolsets: ["send"]`), since the
schema already refuses any name outside the three; a valid
file outside any git tree passes; `make quality` green.

---
*Filled at `/handoff`:*

## Done
- Commits: `a12a9f3` (guards, runner, tracked list, make target, tests,
  lint ban, RFC 2026-11-23 note), `bbdd284` (pre-review fixes: exact
  root-reached answer, hard-link refusal,
  `GIT_DISCOVERY_ACROSS_FILESYSTEM=1`), handoff commit (doc fixes from the
  full round, RFC 2026-11-27-mcpb-bundle note on decision 6).
- Owner, 2026-11-30: real git in tests through
  `test/support/cli-process.ts` (`gitInit`, `tmpGit`); other test files
  are refused the runner by lint.
- Acceptance, `test/mcpb-internal.test.ts`:
  - in a git tree: `TEAM_CONFIG inside a git working tree (real git)` >
    "refuses a file at the top of a working tree", "... deeper ...",
    "... inside the .git directory", "refuses a symlink outside any tree
    that points to a file inside one", "refuses a file under a symlinked
    directory that points into a tree", "refuses a file under a broken
    gitfile inside a working tree", "refuses a file with a second hard
    link, before starting git";
  - git errors: `git errors other than "not a git repository"` >
    `GIT_DIR`/`GIT_WORK_TREE` (also empty), git missing (real runner,
    empty PATH), dubious ownership, Apple git 2.54's
    `not a git repository: (null)`, mount point, signal, spawn error;
    "refuses a file under GIT_CEILING_DIRECTORIES" (real git);
  - schema: `the file the server's schema rejects` (5 cases, "quotes no
    value from the file");
  - narrower list: `toolsets outside the tracked list` > "refuses send
    against a narrower list" (`["core"]` against `["send"]`);
  - valid outside passes: "passes a valid file outside any git working
    tree".
  - `test/lint-rules.test.ts` > "lets test/support/cli-process.ts, and
    no other file, import the git runner".
- 13 hand mutations of `guards.ts`/`git.ts`, each failing at least one test.
- `make mcpb-internal` by hand (2026-11-30): unset `TEAM_CONFIG` refused
  exit 2; the repo's example file refused "inside a git working tree";
  `GIT_DIR=x` refused; unknown key refused with `"x": unknown key`; a
  valid file in `mktemp -d` "TEAM_CONFIG passes" exit 0, also under a
  directory named `a$x`.
- `make quality`: Vitest 60 files, 4885 tests passed; `tools/checks` 159 OK.

## Dead ends
- A JSON tracked list (`toolsets.json`): the core-fence lint tests lint
  every file under `scripts/` and refuse a non-TS one; replaced by
  `toolsets.ts`.

## Open doubts
- `LC_ALL=C` and `GIT_DISCOVERY_ACROSS_FILESYSTEM=1` are untested: this
  machine's git is English, and a mount point needs a mount.
- Not seen by design (guards.ts header, RFC 2026-11-27-mcpb-bundle note
  of 2026-11-30): a work tree with no `.git` (bare dotfiles,
  `core.worktree`), a `.git` git does not accept (no `HEAD`: probed,
  root-reached), a Linux bind mount. T-096's place should avoid them.
- T-103 must check the staged copy and bake that copy, never re-read
  `TEAM_CONFIG` (parked, `docs/improvements.md` entry `bbdd284`).

## Context pressure
ok

## Next action
none (done)

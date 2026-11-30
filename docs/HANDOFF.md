# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T10:53:55+01:00`
- **Describes commit:** `e49ebd5` (T-092 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46395000598
  (workflow `quality`, success, `npm audit --audit-level=high` included).

- **Current task:** T-092 (`manifest.json`, mcpb pin, `make mcpb`), done
  (2026-11-30). Started from `cb62abd`. Code `4a63323`, `9247f26`,
  review fixes `b9261df`; task file "Done" lists tests and the
  `make mcpb` run.

- **Next action:** `/pickup` takes T-102 (first `todo` in row order,
  depends on T-092 `done`): `docs/tasks/T-102-desktop-real-bundle-check.md`.
  An owner-installs spike: build with `make mcpb`
  (`build/freshdesk-mcp.mcpb`).

- **Read before anything else:** T-092 task file, "Owner's answers
  (2026-11-30)" and "Open doubts"; `docs/journal.md` 2026-11-30, the
  three T-092 entries.

- **Reviews:** R1 = `9247f26`. Full round `cb62abd..9247f26`; scoped
  round `9247f26..b9261df`. All quotes (base, HEAD, `--stat`, trailer)
  matched in both rounds.
  - `code-reviewer`, full: 6. (1) `npx mcpb` could fetch an unpinned
    package: fixed (`node_modules/.bin`). (2) `.bin/` entries refused:
    dismissed, real bundle has none and refusing fails closed. (3)
    `optional` lock entries: none in the lock, parked. (4) no `make mcpb`
    evidence: recorded in task "Done". (5) PLAN row "`args` empty": left
    for `/decompose` (see Open doubts). (6) `$zod`: fixed. Scoped: no
    findings, 3 parked. Made one no-op Bash call per round against its
    brief.
  - `security-reviewer`, full: 2 medium, 2 low. (1) `npx`: fixed as
    above. (2) `..`, nested `node_modules`: fixed with tests. (3)
    symlinks: fixed with tests. (4) zod 4 under mcpb: no fix, open doubt.
    Scoped: no findings, 3 parked.
  - `compliance-reviewer`: wireframes `none`, both rounds.
  - Parked items: `docs/improvements.md` entry `b9261df`.

- **Proposed plan changes:** none new. Pending: proposed T-101
  (2026-11-27).

- **Open doubts:**
  - mcpb 2.1.2 on zod 4 via `overrides`: only `validate` and `pack`
    exercised; T-102 is the first real install.
  - `args` `${__dirname}/dist/cli.js`: expansion in `args` unmeasured
    until T-102. PLAN's T-092 row still says "`args` empty" (owner's
    reading in the task file).
  - Carried: `.claude/commands/handoff.md` hash differs from
    `.faigo.json` (keep the skip-CI suffix and full SHA on a faigo
    `update`); T-102's recheck method changed after its scoped round,
    unreviewed; a `${__dirname}` fallback row goes before T-103 and T-098
    if T-102 finds no expansion; `fwd_emails` before T-098 (T-100); send
    RFC's stale A-lines (T-087, T-100); public note to ticket CCs (T-087).

- **Dead ends:** `npm exec --no` instead of `npx`: still queries the
  registry (journal 2026-11-30).

- **Known red:** none.

- **Checkpoint:** `make quality` exit 0 at `b9261df`'s tree: Vitest
  "Test Files 59 passed (59)", "Tests 4844 passed (4844)";
  `tools/checks` "Ran 150 tests", OK. `make mcpb`: "bundle ok:
  manifest.json, dist/, 4 production packages".

# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T09:52:08+01:00`
- **Describes commit:** `4a2fcd2` (handoff stamp skips CI: journal, token
  in a body also skips CI), pushed to `ZanichelliEditore/freshdesk-mcp`.
  **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46385934426
  (workflow `quality`, ran on `4a2fcd2`: `quality (22.19)`,
  `quality (24)`, `checks` all success). `347537e` before it has no run
  (Dead ends).

- **Current task:** improvement `6d73e91` (skip CI on the handoff stamp
  commit), taken by the owner's choice on 2026-11-30 instead of T-093; no
  PLAN row, no task file. Done 2026-11-30. Started from `644be3d`.
  `.claude/commands/handoff.md` step 8: stamp message ends in
  `[skip ci]`. `docs/improvements.md:167` marked taken; `docs/journal.md`
  2026-11-30 notes the faigo-managed file now differs from `.faigo.json`.

- **Next action:** `/pickup` takes T-093 (first `todo`, depends on
  T-090 `done`): `docs/tasks/T-093-user-config-placeholder.md`. Check
  that this handoff's stamp commit has no `quality.yml` run
  (`gh run list --workflow=quality.yml --commit <stamp hash>` empty).

- **Read before anything else:** PLAN M4's amendment note; the previous
  HANDOFF (`587cee7`) owner decisions of 2026-11-30.

- **Reviews:** none run, by the owner's word (2026-11-30: one-line
  change to a command file, reviewers not needed).

- **Proposed plan changes:** none new. Pending: proposed T-101
  (2026-11-27).

- **Open doubts:**
  - `.claude/commands/handoff.md` hash no longer matches `.faigo.json`:
    a faigo `update` must keep `[skip ci]` (journal 2026-11-30).
  - Carried from `587cee7`'s HANDOFF: T-102's recheck method changed
    after the scoped round, unreviewed; a `${__dirname}` fallback row
    goes before T-103 and T-098 if T-102 finds no expansion;
    `fwd_emails` before T-098 (T-100); send RFC's stale A-lines (T-087,
    T-100); public note to ticket CCs (T-087).

- **Dead ends:** `347537e` quoted the skip token in its message body, so GitHub ran no CI for it; the fix commit after it carries no token and is the commit described (journal 2026-11-30).

- **Known red:** none.

- **Checkpoint:** `make quality` exit 0 on the working tree of this
  change. Vitest "Test Files 58 passed (58)", "Tests 4824 passed
  (4824)"; `tools/checks` "Ran 138 tests", OK.

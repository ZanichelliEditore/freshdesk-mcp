# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T12:15:45+01:00`
- **Describes commit:** `eb363e7` (T-094 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46407819367
  (workflow `quality`, success).

- **Current task:** T-094 (`release.yml` pack and attach jobs), done
  (2026-11-30). Started from `5914c03`. Work `3af8483`, owner's run
  amendment `122a3d4`, review fixes `bd4f764`, handoff commit above.
  Task file "Done" lists commits, tests and the dispatch run.

- **Next action:** `/pickup` takes T-095 (first `todo` in row order,
  depends on T-092 `done`): `docs/tasks/T-095-mcpb-internal-guards.md`.

- **Read before anything else:** T-094 task file "Open doubts";
  `docs/journal.md` 2026-11-30, the two T-094 entries.

- **Reviews:** R1 = `122a3d4`. Full round `5914c03..122a3d4`; scoped
  round `122a3d4..bd4f764`. All four quotes matched for all three, both
  rounds.
  - `code-reviewer`, full: 1 medium (attach could gain a third-party
    `uses:`), 3 low (tests ran `-eo pipefail`, Actions runs `bash -e`;
    empty hash on both sides; `overview.md` stale), nits: all fixed in
    `bd4f764`. It made one no-op Bash call (`echo skip`), against rule 8.
    Scoped: clean, 1 parked.
  - `security-reviewer`, full: no blocking; 2 low (empty hash; tests miss
    a second checkout and `${{` in `run:`): fixed. Scoped: no fail-open,
    3 parked.
  - `compliance-reviewer`: wireframes `none`, both rounds.
  - Parked items: `docs/improvements.md` entry `bd4f764`.

- **Proposed plan changes:** none new. Pending: proposed T-101
  (2026-11-27). `dry-run` red on any dispatch while the version is on
  npm: owner chose to accept the run (option 1), no row raised.

- **Open doubts:**
  - `attach` and `publish`'s recheck have never run in CI; the first
    `v*` tag (T-098) is their first run: watch it.
  - Carried: `.claude/commands/handoff.md` hash differs from
    `.faigo.json` (keep skip-CI suffix and full SHA on a faigo
    `update`); `fwd_emails` before T-098 (T-100); send RFC's stale
    A-lines (T-087, T-100); public note to ticket CCs (T-087); T-102's
    post-scoped-round decode fix, unreviewed, owner judges.

- **Dead ends:** none (one mis-anchored mutation, task file).

- **Known red:** `release.yml` `dry-run` on `workflow_dispatch` (run
  46403091149): npm refuses 0.3.1, already published. Accepted by the
  owner 2026-11-30; not in `make quality`.

- **Checkpoint:** `make quality` exit 0 on `bd4f764`: Vitest
  "Test Files 59 passed (59)", "Tests 4844 passed (4844)";
  `tools/checks` "Ran 159 tests", OK; gitleaks Passed.

# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T13:42:30+01:00`
- **Describes commit:** `7a47faa` (T-096 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46421357437
  (workflow `quality`, success).

- **Current task:** T-096 (Zanichelli team config in its internal place),
  done (2026-11-30). Started from `b1b92cb`. Work `5f4805c`, handoff
  commit above. Task file "Done" has the dated smoke, `mcpb-internal` and
  quality lines; places named by slug, mapped in `docs/private/account-facts.md`.

- **Next action:** `/pickup` takes T-097 (Italian operator guide; first
  `todo` in row order, depends on T-102 `done`): `docs/tasks/T-097-guida-operatore.md`.

- **Read before anything else:** T-096 task file "Open doubts" (a
  leafless category choice is always uncategorised; one checkbox left out
  of `fields`).

- **Reviews:** R1 = `5f4805c`. Full round `b1b92cb..5f4805c`; no scoped
  round (fixes are task-file text only, no mechanism). All four quotes
  matched for all three.
  - `code-reviewer`: 1 medium (no dated `make quality` line in "Done"):
    fixed; 2 low (Context pressure and status unfilled; one undated
    narrative bullet): fixed in the handoff commit.
  - `security-reviewer`: no high or medium; 2 low: backup in `~/Documents`
    may sync to iCloud (probed 2026-11-30: no iCloud Documents folder, no
    `~/Library/CloudStorage`: dismissed); not-in-git check is a snapshot
    (dismissed: `make mcpb-internal` re-checks at build, T-095/T-103).
  - `compliance-reviewer`: wireframes `none`.

- **Proposed plan changes:** none new. Pending: proposed T-101
  (2026-11-27).

- **Open doubts:**
  - The team file's labels were read into the T-096 session transcript
    (owner's choice, 2026-11-30); none in git.
  - Carried: `LC_ALL=C` and `GIT_DISCOVERY_ACROSS_FILESYSTEM=1` untested
    (T-095); `attach` and `publish`'s recheck first run at the first `v*`
    tag (T-098); `.claude/commands/handoff.md` hash differs from
    `.faigo.json`; `fwd_emails` before T-098 (T-100); send RFC's stale
    A-lines (T-087, T-100); public note to ticket CCs (T-087); T-102's
    post-scoped-round decode fix, unreviewed, owner judges.

- **Dead ends:** none.

- **Known red:** `release.yml` `dry-run` on `workflow_dispatch` (run
  46403091149): npm refuses 0.3.1, already published. Accepted by the
  owner 2026-11-30; not in `make quality`.

- **Checkpoint:** `make quality` exit 0 on `5f4805c`: Vitest
  "Test Files 60 passed (60)", "Tests 4885 passed (4885)";
  `tools/checks` "Ran 159 tests", OK; gitleaks Passed.

# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T12:59:12+01:00`
- **Describes commit:** `5350f29` (T-095 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46414432658
  (workflow `quality`, success).

- **Current task:** T-095 (`make mcpb-internal`: the refusals), done
  (2026-11-30). Started from `68727e7`. Work `a12a9f3`, pre-review fixes
  `bbdd284`, handoff commit above (full-round doc fixes). Task file "Done"
  lists tests, mutations and the hand runs of the make target.

- **Next action:** `/pickup` takes T-096 (first `todo` in row order,
  depends on T-090 `done`; an owner action: `make smoke` with the team
  file in its internal place): `docs/tasks/T-096-*.md`.

- **Read before anything else:** T-095 task file "Open doubts" (what the
  git check cannot see: T-096's place should avoid it); RFC
  `2026-11-27-mcpb-bundle` note of 2026-11-30 after decision 6.

- **Reviews:** R1 = `bbdd284`. Full round `68727e7..bbdd284`; no scoped
  round (the fixes after it are docs only, no mechanism changed). All four
  quotes matched for all three.
  - Before it, an invalid pre-review on `68727e7..a12a9f3` (no diff file,
    then a diff file not in the handoff format: security-reviewer red
    gate both times; code-reviewer made two read-only Bash calls, against
    rule 8). Its findings led to `bbdd284`; a probe confirmed one
    fail-open: Apple git 2.54's `not a git repository: (null)`.
  - `code-reviewer`, full: 1 medium (dotfiles limit only in a comment):
    fixed (overview, RFC note); 3 low: env lists missing
    `GIT_DISCOVERY_ACROSS_FILESYSTEM` (fixed); cli/Makefile untested
    (hand runs in the task file, parked); directory/FIFO `TEAM_CONFIG`
    (parked); TOCTOU for T-103 (parked).
  - `security-reviewer`, full: no high or medium; 3 low: `.git` git does
    not accept passes (probed: true; documented as a limit), bind mounts
    (documented), check-then-read (T-103, parked); info: git from PATH
    (parked).
  - `compliance-reviewer`: wireframes `none`.
  - Parked items: `docs/improvements.md` entry `bbdd284`.

- **Proposed plan changes:** none new. Pending: proposed T-101
  (2026-11-27).

- **Open doubts:**
  - `LC_ALL=C` and `GIT_DISCOVERY_ACROSS_FILESYSTEM=1` untested (English
    git here; needs a mount).
  - Carried: `attach` and `publish`'s recheck first run at the first `v*`
    tag (T-098); `.claude/commands/handoff.md` hash differs from
    `.faigo.json`; `fwd_emails` before T-098 (T-100); send RFC's stale
    A-lines (T-087, T-100); public note to ticket CCs (T-087); T-102's
    post-scoped-round decode fix, unreviewed, owner judges.

- **Dead ends:** a JSON tracked list (lint fence tests refuse non-TS
  files under `scripts/`): task file.

- **Known red:** `release.yml` `dry-run` on `workflow_dispatch` (run
  46403091149): npm refuses 0.3.1, already published. Accepted by the
  owner 2026-11-30; not in `make quality`.

- **Checkpoint:** `make quality` exit 0 on the handoff tree: Vitest
  "Test Files 60 passed (60)", "Tests 4885 passed (4885)";
  `tools/checks` "Ran 159 tests", OK; gitleaks Passed.

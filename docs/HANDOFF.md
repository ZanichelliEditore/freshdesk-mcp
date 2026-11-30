# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T14:02:33+01:00`
- **Describes commit:** `dc81804` (T-097 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46424588024
  (workflow `quality`, success).

- **Current task:** T-097 (Italian operator guide), done (2026-11-30).
  Started from `f3c862e`. Work `3c79f97`, `4e97772`, `4addc15`,
  `812dcf8`, then the handoff commit. Task file "Done" lists the tests
  by name, the mutations and the `make quality` line.

- **Next action:** `/pickup` takes T-103 (`make mcpb-internal TAG=`;
  first `todo` in row order, depends on T-095, T-094, T-102, all
  `done`): `docs/tasks/T-103-mcpb-internal-repack.md`.

- **Read before anything else:** T-097 task file "Open doubts": the
  guide says the internal bundle's form has no "Team config file"
  field, which T-103 must make true (or the sentence changes).

- **Reviews:** R1 = `3c79f97`.
  - Full round `f3c862e..3c79f97`, dispatched with the range only, no
    diff file (the security reviewer read the two files at HEAD instead
    of the diff); no quotes. `code-reviewer`: 4 medium, 5 low;
    `security-reviewer`: 4 medium, 4 low; `compliance-reviewer`:
    wireframes `none`. All fixed in `4e97772` except: release-page link
    and SHA-256 check (parked); widening the rule to `write` (owner
    said yes 2026-11-30, `812dcf8`).
  - Scoped round `3c79f97..812dcf8`, all three, with diff file; all
    four quotes matched for all three. No finding falsifying acceptance
    or failing open. Parked: internal-form sentence until T-103;
    one long line; write tools' descriptions and README (proposed
    T-105). `code-reviewer` made one `echo skip` Bash call (read
    nothing). An earlier informal scoped dispatch (code-reviewer only,
    `3c79f97..4e97772`): pattern gaps parked (`4addc15`).

- **Proposed plan changes:** T-105 (2026-11-30): never "always allow"
  for `write` in the write tools' descriptions and README. Pending:
  T-101 (2026-11-27).

- **Open doubts:**
  - `812dcf8` (owner's widening) was reviewed only in the scoped round.
  - Carried: `LC_ALL=C` and `GIT_DISCOVERY_ACROSS_FILESYSTEM=1` untested
    (T-095); `attach` and `publish`'s recheck first run at the first `v*`
    tag (T-098); `.claude/commands/handoff.md` hash differs from
    `.faigo.json`; `fwd_emails` before T-098 (T-100); send RFC's stale
    A-lines (T-087, T-100); public note to ticket CCs (T-087); T-102's
    post-scoped-round decode fix, unreviewed, owner judges.

- **Dead ends:** one test sample hit `account-patterns`; see T-097 task
  file.

- **Known red:** `release.yml` `dry-run` on `workflow_dispatch` (run
  46403091149): npm refuses 0.3.1, already published. Accepted by the
  owner 2026-11-30; not in `make quality`.

- **Checkpoint:** `make quality` exit 0 on `812dcf8`: Vitest
  "Test Files 61 passed (61)", "Tests 4894 passed (4894)";
  `tools/checks` "Ran 159 tests", OK; gitleaks Passed.

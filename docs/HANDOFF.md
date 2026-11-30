# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T15:30:29+01:00`
- **Describes commit:** `e755137` (T-098 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46439863372
  (workflow `quality`, success).

- **Current task:** T-098 (1.0.0: version, CHANGELOG, tag), done
  (2026-11-30). Started from `9169b46`. Work `cf0d4b4`, `499ca57`, then
  `7ab123d` (a first handoff commit, started before the owner asked;
  left unstamped), then this handoff commit. Owner pushed `v1.0.0` on `499ca57`; release run
  green, https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46432487133;
  GitHub release carries `freshdesk-mcp.mcpb` with its SHA-256
  (`d2459992...ca3a9`, recomputed equal); npm 1.0.0 published with
  provenance, `latest: 1.0.0`. Task file "Done" has the details.

- **Next action:** `/pickup` takes T-104 (internal bundle from the
  v1.0.0 release, owner action; depends on T-098, T-103, T-096, all
  `done`): `docs/tasks/T-104-*.md`.

- **Read before anything else:** T-103 task file "Open doubts" (`OUT=`
  required with `TAG`; a signed bundle would be refused; 1.0.0 is
  unsigned). The real team config path is in the gitignored
  `docs/private/account-facts.md` (slug `maintainer-app-support`).

- **Reviews:** R1 = `cf0d4b4`.
  - Full round `9169b46..cf0d4b4`, all three, framed diff file, all four
    quotes matched for all three. `compliance-reviewer`: wireframes
    `none`. `security-reviewer`: none (checked the dropped release gates
    against PLAN: OD-16, OD-34/T-087 met). `code-reviewer`: 2 low: Fixed/
    Changed entries for things in no released version, fixed in
    `499ca57`; "confirm T-087 done", dismissed (`done (2026-11-26)`). No
    Bash call.
  - No scoped round: `499ca57` is CHANGELOG wording only, no mechanism
    (rule 9).

- **Proposed plan changes:** new T-106 (`created` in ticket rows and
  detail; owner asked 2026-11-30). Carried: T-105 (2026-11-30), T-101
  (2026-11-27). The owner declined a row for "a nested choice with no
  lower levels counts as uncategorised" (2026-11-30).

- **Open doubts:**
  - `1ecbb49` (T-103) reviewed by no round.
  - Carried: "Through `make mcpb-internal TAG=`" not spawned by a test;
    `812dcf8` reviewed only in T-097's scoped round; `LC_ALL=C` and
    `GIT_DISCOVERY_ACROSS_FILESYSTEM=1` untested (T-095);
    `.claude/commands/handoff.md` hash differs from `.faigo.json`;
    `fwd_emails` (T-100); send RFC's stale A-lines (T-087, T-100); public
    note to ticket CCs (T-087); T-102's post-scoped-round decode fix,
    unreviewed, owner judges.

- **Dead ends:** none.

- **Known red:** `release.yml` `dry-run` on `workflow_dispatch` is red
  whenever `package.json` holds a published version (now 1.0.0; run
  46403091149 for 0.3.1). Accepted by the owner 2026-11-30; not in
  `make quality`.

- **Checkpoint:** `make quality` exit 0 on `499ca57`: Vitest
  "Test Files 62 passed (62)", "Tests 4961 passed (4961)";
  `tools/checks` "Ran 159 tests", OK; gitleaks Passed. Same counts
  again on `7ab123d`'s tree at this handoff.

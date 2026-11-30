# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T18:24:58+01:00`
- **Describes commit:** `6d7af7b` (T-107 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46473228093
  (workflow `quality`, success).

- **Current task:** T-107 (1.1.0 release), done (2026-11-30). Started
  from `4e281d3`. Release commit `f2088dc`; the owner pushed `v1.1.0` on
  it. Release run green:
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46471995652.
  GitHub release `v1.1.0` carries `freshdesk-mcp.mcpb`, with its SHA-256
  in the notes. See `docs/tasks/T-107-release-1-1-0.md` "Done".

- **Next action:** `/pickup`. No row is `doing`. T-108 (internal bundle
  from v1.1.0) is `todo` and its dependencies are done. It is an owner
  action: the session never holds the team config's path.

- **Read before anything else:** T-107's "Open doubts"; T-104's "Done"
  as the model for T-108.

- **Reviews:** R1 = `f2088dc`, full round `4e281d3..f2088dc`, all three.
  Quotes matched for each.
  - `code-reviewer`: no findings. Left unchecked: a leftover `1.0.0` in
    prose. Checked in the main session: `git grep` on README, operator
    guide and catalogue finds only the version policy at `README.md:21`,
    which is history.
  - `security-reviewer`: no findings.
  - `compliance-reviewer`: wireframes `none`, nothing to check.
  - No scoped round: no fixes.

- **Proposed plan changes:** none new. Carried: T-105 (2026-11-30).

- **Open doubts:**
  - Not observed in session: npm `@zanichelli/freshdesk-mcp@1.1.0`, its
    provenance, and `npx @zanichelli/freshdesk-mcp@1.1.0 --version`.
    `npm view` answered E404 right after `publish` (registry lag). The
    owner closed T-107 without the wait and checks these (2026-11-30).
  - Carried: `CHANGELOG.md:3-4` and `README.md:21` "0.x until M4, then
    1.0.0" (history); `docs/tasks/T-104-internal-bundle-v1.md:14` omits
    `OUT=`; T-099 parked at `proposed`; operator docs no longer name ticket
    CCs (RFC residual risk, accepted); ticket view `created_at` unmeasured;
    PLAN's `proposed` rule does not describe a parked sized row like
    T-099; `1ecbb49` (T-103) reviewed by no round; "Through
    `make mcpb-internal TAG=`" not spawned by a test; `812dcf8` reviewed
    only in T-097's scoped round; `LC_ALL=C` and
    `GIT_DISCOVERY_ACROSS_FILESYSTEM=1` untested (T-095);
    `.claude/commands/handoff.md` hash differs from `.faigo.json`; T-102's
    post-scoped-round decode fix, unreviewed, owner judges.

- **Dead ends:** none.

- **Known red:** `release.yml` `dry-run` on `workflow_dispatch` is red
  whenever `package.json` holds a published version (now 1.1.0).
  Accepted by the owner 2026-11-30; not in `make quality`.

- **Checkpoint:** `make quality` exit 0 on `f2088dc`'s tree: Vitest
  "Test Files 62 passed (62)", "Tests 4965 passed (4965)"; `tools/checks`
  "Ran 159 tests", OK; gitleaks Passed (staged and history).

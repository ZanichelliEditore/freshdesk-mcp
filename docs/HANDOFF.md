# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T16:14:52+01:00`
- **Describes commit:** `891f6e8` (T-099 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46448253257
  (workflow `quality`, success).

- **Current task:** T-099 (M4 acceptance: operator install), parked by
  the owner, `proposed (2026-11-30)`: not needed now, to be taken when an
  operator is at hand. Started from `3daa2c7`. Parking `2a8db30`, then
  this handoff commit (review fixes: the parking note moved from the
  acceptance cell to an M4 note in `docs/tasks/PLAN.md`). Nothing of the
  acceptance was run; M4's Done-when (SPEC §13) is not demonstrated.

- **Next action:** no `todo` row is free. At `/pickup`, the owner either
  confirms a `proposed` row as `todo` (T-105, T-106, T-101) or runs
  `/decompose`; T-099 returns to `todo` only by the owner's word.

- **Read before anything else:** the PLAN note "T-099 parked
  (2026-11-30, owner)" under M4's order line.

- **Reviews:** R1 = `2a8db30`.
  - Full round `3daa2c7..2a8db30`, all three, framed diff file, all four
    quotes matched for all three. `compliance-reviewer`: wireframes
    `none`. `security-reviewer`: none, no account value. `code-reviewer`:
    Medium, HANDOFF pointed at T-099: fixed by this rewrite; Low,
    `proposed` used for a sized row with a task file: the PLAN note
    states it, the rule change left to the owner (open doubt); Low,
    parking note in the acceptance cell: fixed, moved to the M4 note.
  - No scoped round: the fixes are wording only, no mechanism (rule 9).

- **Proposed plan changes:** none new. Carried: T-106 (2026-11-30), T-105
  (2026-11-30), T-101 (2026-11-27).

- **Open doubts:**
  - New: PLAN.md's `proposed` rule ("not yet sized … no task file") does
    not describe a parked sized row like T-099: owner to judge at the
    next `/decompose`.
  - Carried: `1ecbb49` (T-103) reviewed by no round; "Through `make
    mcpb-internal TAG=`" not spawned by a test; `812dcf8` reviewed only in
    T-097's scoped round; `LC_ALL=C` and `GIT_DISCOVERY_ACROSS_FILESYSTEM=1`
    untested (T-095); `.claude/commands/handoff.md` hash differs from
    `.faigo.json`; `fwd_emails` (T-100); send RFC's stale A-lines (T-087,
    T-100); public note to ticket CCs (T-087); T-102's post-scoped-round
    decode fix, unreviewed, owner judges.

- **Dead ends:** none.

- **Known red:** `release.yml` `dry-run` on `workflow_dispatch` is red
  whenever `package.json` holds a published version (now 1.0.0; run
  46403091149 for 0.3.1). Accepted by the owner 2026-11-30; not in
  `make quality`.

- **Checkpoint:** `make quality` exit 0 on `2a8db30`'s tree: Vitest
  "Test Files 62 passed (62)", "Tests 4961 passed (4961)";
  `tools/checks` "Ran 159 tests", OK; gitleaks Passed.

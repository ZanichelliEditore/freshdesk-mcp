# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T18:06:02+01:00`
- **Describes commit:** `fa1c04a` (T-107 plan handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46469628018
  (workflow `quality`, success).

- **Current task:** `/decompose` of one row from the owner (2026-11-30):
  a minor release, 1.1.0. Started from `1fa9c99`. Commits `c77008f`
  (T-107 and T-108 sized `todo`), then this handoff commit (review
  fixes). Owner approved the plan and kept T-108 (2026-11-30).

- **Next action:** `/pickup`, which takes T-107
  (`docs/tasks/T-107-release-1-1-0.md`). The owner pushes the `v1.1.0`
  tag; the session watches the release run.

- **Read before anything else:** PLAN.md note "`/decompose` minor
  release (2026-11-30)" under M4; T-098's "Done" as the model.

- **Reviews:** R1 = `c77008f`, full round `1fa9c99..c77008f`, all three.
  - `code-reviewer`: no high; medium, the `npx ... --version` check not
    required (fixed: in T-107's acceptance and row); medium, docs
    unchecked for a pinned `1.0.0` (dismissed: `git grep` finds only the
    six known files and the version-policy lines `README.md:21`,
    `SPEC.md:415`); low, lock's version unchecked, T-101's CHANGELOG
    entry not in acceptance, T-108 not checking the bundle derives from
    the release (all fixed: acceptance, row and task file aligned).
  - `security-reviewer`: no findings; informational, T-108's command
    lacked the required `OUT=` (fixed in the task file).
  - `compliance-reviewer`: first dispatch "task file not found" (red
    gate: no `doing` row, task file absent at base); redone with PLAN.md
    as the task file, quotes matched: wireframes `none`.
  - No scoped round: the fixes are acceptance wording, no mechanism
    (rule 9).

- **Proposed plan changes:** none new. Carried: T-105 (2026-11-30).

- **Open doubts:**
  - `CHANGELOG.md:3-4` and `README.md:21` still read "0.x until M4, then
    1.0.0"; true as history, not touched by T-107.
  - `docs/tasks/T-104-internal-bundle-v1.md:14` omits `OUT=` too (done,
    left as is).
  - Carried: T-099 parked at `proposed` (owner, 2026-11-30); operator
    docs no longer name ticket CCs (RFC residual risk, accepted); ticket
    view `created_at` unmeasured; PLAN's `proposed` rule does not
    describe a parked sized row like T-099; `1ecbb49` (T-103) reviewed by
    no round; "Through `make mcpb-internal TAG=`" not spawned by a test;
    `812dcf8` reviewed only in T-097's scoped round; `LC_ALL=C` and
    `GIT_DISCOVERY_ACROSS_FILESYSTEM=1` untested (T-095);
    `.claude/commands/handoff.md` hash differs from `.faigo.json`;
    T-102's post-scoped-round decode fix, unreviewed, owner judges.

- **Dead ends:** compliance dispatch with T-107 named as the task file
  (journal entry 2026-11-30, T-107).

- **Known red:** `release.yml` `dry-run` on `workflow_dispatch` is red
  whenever `package.json` holds a published version (now 1.0.0).
  Accepted by the owner 2026-11-30; not in `make quality`.

- **Checkpoint:** `make quality` exit 0 on `c77008f`'s tree: Vitest
  "Test Files 62 passed (62)", "Tests 4965 passed (4965)"; `tools/checks`
  "Ran 159 tests", OK; gitleaks Passed (staged and history).

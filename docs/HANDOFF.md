# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T17:12:51+01:00`
- **Describes commit:** `4a74342` (T-106 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46459442888
  (workflow `quality`, success).

- **Current task:** T-106, `created` in ticket rows and ticket detail,
  done (2026-11-30). Started from `0c39052`. Work commit `bef1a60`, then
  this handoff commit. Task file `docs/tasks/T-106-created-in-rows.md`
  ("Done" lists the tests).

- **Next action:** PLAN.md has no `todo` row left. The owner chooses
  what comes next: set one of the `proposed` rows (T-105, T-101, T-099)
  to `todo` through `/decompose`, or raise a new one. `/pickup` then
  stops at "no task to take" until that is done.

- **Read before anything else:** PLAN rows T-105, T-101, T-099 (all
  `proposed`) and the "T-099 parked" note under M4's order line.

- **Reviews:** R1 = `bef1a60`.
  - Full round `0c39052..bef1a60`, all three, framed diff file, all four
    quotes matched for all three. `compliance-reviewer`: wireframes
    `none`. `security-reviewer`: none; `created` goes through
    `isoUpdated` (never raw text), safety core not touched, no account
    value. `code-reviewer`: acceptance met; Low, no tool-level test of
    `get_ticket`'s top-level `ticket.created` (or `list_tickets` with
    `detail: true`): parked in `docs/improvements.md`; Low, ticket view
    `created_at` unmeasured: in Open doubts; Nit, two comment lines
    longer than their neighbours (`rows.ts:5`, `triage-queue.ts:12`):
    dismissed, prettier and eslint pass.
  - No scoped round: no fix after R1 (rule 9).

- **Proposed plan changes:** none new. Carried: T-105 (2026-11-30),
  T-101 (2026-11-27).

- **Open doubts:**
  - New: the ticket view (`GET /tickets/{id}`) carrying `created_at` is
    assumed from Freshdesk's documentation, not measured; without it
    `get_ticket` shows `created: null` (fails safe). `make smoke` would
    settle it.
  - Carried: PLAN.md's `proposed` rule does not describe a parked sized
    row like T-099; `1ecbb49` (T-103) reviewed by no round; "Through
    `make mcpb-internal TAG=`" not spawned by a test; `812dcf8` reviewed
    only in T-097's scoped round; `LC_ALL=C` and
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

- **Checkpoint:** `make quality` exit 0 on `bef1a60`'s tree: Vitest
  "Test Files 62 passed (62)", "Tests 4965 passed (4965)";
  `tools/checks` "Ran 159 tests", OK; gitleaks Passed.

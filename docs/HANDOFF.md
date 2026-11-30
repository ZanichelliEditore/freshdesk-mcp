# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T17:32:43+01:00`
- **Describes commit:** `095d905` (T-101 plan handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46463450082
  (workflow `quality`, success).

- **Current task:** `/decompose T-101` (plan session), done (2026-11-30).
  Started from `f853aba`. Commits `2908b15` (row sized), `2a4ccec` (full
  round fixes), then this handoff commit (scoped round fix, parked notes).
  T-101 is `todo (2026-11-30)`, task file
  `docs/tasks/T-101-ticket-cc-sentence.md`; the `/decompose T-101` note
  under M3's order line in PLAN.md records the owner's four answers.

- **Next action:** `/pickup` takes T-101 (only `todo` row, T-100 `done`).
  First step: the RFC amendment (task file "Steps" 1), base `2908b15`.

- **Read before anything else:** PLAN's `/decompose T-101` note;
  T-101's task file "In scope" and "Acceptance"; T-100's "Open doubts".

- **Reviews:** R1 = `2908b15`.
  - Full round `f853aba..2908b15`, all three, all four quotes matched.
    `compliance-reviewer`: first dispatch "task file not found" (diff file
    named the new task file, absent at base; red gate), redone with
    PLAN.md as the task file: wireframes `none`. `security-reviewer`:
    Medium, `src/core` check against `main` could not fail (fixed: base
    `2908b15`); Low, OD-21 (c)'s condition unrecorded (fixed); Low,
    residual risk to threats 1 and 2 unstated (fixed). `code-reviewer`:
    Medium, same `src/core` check (fixed); Medium, grep missed
    `overview.md` (fixed); Low, confirm-test lines wrong (fixed); Low,
    other test files unchecked (grep done, none); Low, row and task file
    misaligned (fixed); Low, split point's acceptance unclear (fixed).
  - Scoped round `2908b15..2a4ccec`, all three, quotes matched.
    `compliance-reviewer`: `none`. `security-reviewer`: no blocking
    finding; two parked. `code-reviewer`: one acceptance line could not
    fail (the note's automations sentence untested): fixed in this commit
    by an added assertion, no mechanism changed; four parked. Parked notes
    in `docs/improvements.md` (`2a4ccec` lines).

- **Proposed plan changes:** none new. Carried: T-105 (2026-11-30).

- **Open doubts:**
  - T-101 deviates from SPEC §14.1 (three modules), accepted at
    `/decompose` for one deleted shared sentence; split point T-107.
  - Carried: ticket view `created_at` unmeasured (T-106, `make smoke`);
    PLAN's `proposed` rule does not describe a parked sized row like
    T-099; `1ecbb49` (T-103) reviewed by no round; "Through
    `make mcpb-internal TAG=`" not spawned by a test; `812dcf8` reviewed
    only in T-097's scoped round; `LC_ALL=C` and
    `GIT_DISCOVERY_ACROSS_FILESYSTEM=1` untested (T-095);
    `.claude/commands/handoff.md` hash differs from `.faigo.json`; public
    note to ticket CCs (T-087); T-102's post-scoped-round decode fix,
    unreviewed, owner judges. `fwd_emails` and the send RFC's stale A-lines
    are now in T-101's scope.

- **Dead ends:** none.

- **Known red:** `release.yml` `dry-run` on `workflow_dispatch` is red
  whenever `package.json` holds a published version (now 1.0.0). Accepted
  by the owner 2026-11-30; not in `make quality`.

- **Checkpoint:** `make quality` exit 0 on this handoff's tree: Vitest "Test Files 62 passed (62)",
  "Tests 4965 passed (4965)"; `tools/checks` "Ran 159 tests", OK;
  gitleaks Passed.

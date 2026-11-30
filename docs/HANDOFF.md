# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T17:52:42+01:00`
- **Describes commit:** `aa17daf` (T-101 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46467132351
  (workflow `quality`, success).

- **Current task:** T-101, `done (2026-11-30)`. Started from `aa21a82`.
  Commits `71a6e1e` (RFC amendment, SPEC, T-100 pointers), `ca9dc60`
  (tests first, then the sentence dropped from `src/tools/` and the user
  docs), then this handoff commit (review fixes). Task file
  `docs/tasks/T-101-ticket-cc-sentence.md` "Done". No split: T-107 not
  created.

- **Next action:** `/pickup`. No `todo` row is left: T-099 and T-105 are
  `proposed` (owner sizes them with `/decompose`).

- **Read before anything else:** RFC `2026-11-26-send-safety-core`
  "Amendments", 2026-11-30 entry; T-101's "Open doubts".

- **Reviews:** R1 = `ca9dc60`.
  - `rfc-reviewer` on the amendment draft (before `71a6e1e`): no high,
    two medium (forward-then-reply `fwd_emails` case missing from the
    residual risk; threat 3 stated `fwd_emails` as fact), four low
    (OD-28/OD-29 "unchecked", public-note CC notification unchecked,
    "declined as before", README-only alternative); all fixed by wording.
  - Full round `aa21a82..ca9dc60`, all three. First dispatch with a plain
    `git diff` file: compliance "task file not found", code and security
    could not quote the frame (red gates; code found two low, security
    none in content). Redone with the `/handoff` recipe's file, all four
    quotes matched for all three. `compliance-reviewer`: wireframes
    `none`. `code-reviewer`: clean; low, absence tests miss a reworded
    sentence (fixed: exact note asserted in `confirm.test.ts`); low,
    `CC_SENTENCE` kept for the forward case (dismissed: task allows it);
    low, two RFC lines unwrapped (fixed). `security-reviewer`: no high or
    medium; low, operator docs read the preview's recipients as complete
    (dismissed: the owner's accepted residual risk; Open doubts).
  - No scoped round: the fixes after R1 change no mechanism (rule 9).

- **Proposed plan changes:** none new. Carried: T-105 (2026-11-30).

- **Open doubts:**
  - Operator docs no longer name ticket CCs; the residual risk is in the
    RFC, accepted by the owner (2026-11-27, 2026-11-30). Owner may reopen.
  - Public note notifying ticket CCs, a reply copying `fwd_emails`: not
    tested, accepted.
  - Owner asked mid-session (2026-11-30) whether a canned response's
    image can be sent: no (plain-text body, no attachments, RFC OD-24 and
    "Given up"); a change would be a core RFC. Not logged as a row.
  - Carried: ticket view `created_at` unmeasured (T-106, `make smoke`);
    PLAN's `proposed` rule does not describe a parked sized row like
    T-099; `1ecbb49` (T-103) reviewed by no round; "Through
    `make mcpb-internal TAG=`" not spawned by a test; `812dcf8` reviewed
    only in T-097's scoped round; `LC_ALL=C` and
    `GIT_DISCOVERY_ACROSS_FILESYSTEM=1` untested (T-095);
    `.claude/commands/handoff.md` hash differs from `.faigo.json`; public
    note to ticket CCs (T-087); T-102's post-scoped-round decode fix,
    unreviewed, owner judges.

- **Dead ends:** the first reviewer dispatch with a plain diff file (see
  Reviews); journal entry 2026-11-30.

- **Known red:** `release.yml` `dry-run` on `workflow_dispatch` is red
  whenever `package.json` holds a published version (now 1.0.0). Accepted
  by the owner 2026-11-30; not in `make quality`.

- **Checkpoint:** `make quality` exit 0 on this handoff's tree: Vitest
  "Test Files 62 passed (62)", "Tests 4965 passed (4965)"; `tools/checks`
  "Ran 159 tests", OK; gitleaks Passed (staged and history).

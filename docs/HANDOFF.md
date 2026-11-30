# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T16:03:46+01:00`
- **Describes commit:** `bd65e8c` (T-104 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46446103786
  (workflow `quality`, success).

- **Current task:** T-104 (internal bundle from the v1.0.0 release, owner
  action), done (2026-11-30). Started from `eb8e35e`. Work `8e461f8`, then
  this handoff commit (review wording fixes in the task file). The owner
  built the bundle before the session; the session checked it read-only:
  task file "Done". Its SHA-256 is in the gitignored
  `docs/private/account-facts.md`, slug `internal-bundle-v1.0.0`.

- **Next action:** `/pickup` takes T-099 (M4 acceptance: an operator
  installs on a clean machine; owner and an operator; depends on T-104,
  T-097, T-102, all `done`): `docs/tasks/T-099-operator-install.md`.

- **Read before anything else:** the bundle to hand the operator is slug
  `internal-bundle-v1.0.0` (place and SHA-256 in
  `docs/private/account-facts.md`). T-102's findings on key storage
  (SPEC §10) are what T-099's "key's storage" line checks against.

- **Reviews:** R1 = `8e461f8`.
  - Full round `eb8e35e..8e461f8`, all three, framed diff file, all four
    quotes matched for all three. `compliance-reviewer`: wireframes
    `none`. `code-reviewer`: Medium, "`make quality` green" pointed at an
    old checkpoint: fixed (counts on `8e461f8`'s tree in "Done"); Low,
    build time without zone: fixed (`+01:00`). No Bash call.
    `security-reviewer`: no blocking; Low, release-notes hash shares the
    release's trust root: dismissed, it is the check RFC
    `2026-11-27-mcpb-bundle` defines (a change needs an RFC); Low, owner's
    run attested not observed: accepted by the owner (2026-11-30); Low,
    CRC32 per entry not cryptographic: dismissed, local build from a
    hash-checked file; Info, other manifest fields unchecked: fixed, the
    session diffed both manifests and "Done" lists every difference.
  - No scoped round: the fixes are task-file wording only, no mechanism
    (rule 9).

- **Proposed plan changes:** none new. Carried: T-106 (2026-11-30), T-105
  (2026-11-30), T-101 (2026-11-27).

- **Open doubts:**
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

- **Checkpoint:** `make quality` exit 0 on `8e461f8`'s tree: Vitest
  "Test Files 62 passed (62)", "Tests 4961 passed (4961)";
  `tools/checks` "Ran 159 tests", OK; gitleaks Passed.

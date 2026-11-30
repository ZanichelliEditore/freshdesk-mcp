# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T09:43:10+01:00`
- **Describes commit:** `587cee7` (decompose M4 amendment: handoff),
  pushed to `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46384219033
  (workflow `quality`, ran on `587cee7`: `quality (22.19)`,
  `quality (24)`, `checks` all success).

- **Current task:** `/decompose M4` amendment, a plan session (no row),
  done 2026-11-30, approved by the owner. T-092 to T-099 sized `todo
  (2026-11-30)`; T-102, T-103, T-104 added. See PLAN M4 "`/decompose
  M4` amendment (2026-11-30)". Commits `a6960d3` (improvements line),
  `0e3e765` (plan), `cd507e3` (full-round fixes), `56b3d26`
  (scoped-round fixes), then this handoff commit. Started from
  `6d73e91`.

- **Next action:** `/pickup` takes T-093 (first `todo`, depends on
  T-090 `done`): `docs/tasks/T-093-user-config-placeholder.md`.

- **Read before anything else:** PLAN M4's amendment note; the owner's
  decisions of 2026-11-30 (below).

- **Owner decisions (2026-11-30):** T-094 has no build guard (transit-only
  hashes, risk accepted; RFC decision 5 dated note); manifest
  `default: ""` check dropped (`docs/improvements.md`); internal-bundle
  script in TypeScript under `scripts/mcpb-internal/`; the session may
  start T-094's `workflow_dispatch` run.

- **Reviews:** full round, R1 = `0e3e765`, range `6d73e91..0e3e765`, all
  three quotes matched: compliance-reviewer, Wireframes `none`, nothing
  to check; code-reviewer 5 medium (T-095 list test could not fail,
  T-103 missing T-102 dependency, T-103 refusal gaps, T-094 `needs`,
  T-102 key order) and 7 low (row/file drift, RFC stale, calibration),
  all fixed in `cd507e3`; security-reviewer 2 medium-high (T-094 token
  and permissions scope, T-103 zip entries and `TAG`), 2 medium (ASCII-only
  recheck, attach `needs`), lows (output symlinks, staged copy, field-name
  tie, home paths), all fixed; no personal data. Scoped round, range
  `0e3e765..cd507e3`, all three quotes matched: compliance none;
  security 2 fail-open (base64 offsets and compressed files; reconfigure
  path), code 1 order error (`${__dirname}` fallback before T-103) and
  1 fail-open (`grep -P` absent on macOS): fixed in `56b3d26`; parked:
  `docs/improvements.md`. **Those fixes changed T-102's recheck method
  again and were not reviewed again (rule 9): reported to the owner.**
  No third round.

- **Proposed plan changes:** none new. Pending: proposed T-101
  (2026-11-27).

- **Open doubts:**
  - T-102's recheck method changed after the scoped round, unreviewed.
  - A `${__dirname}` fallback row, if T-102 finds no expansion, goes
    before T-103 and T-098.
  - Carried: `fwd_emails` before T-098 (T-100); send RFC's stale A-lines
    (T-087, T-100); public note to ticket CCs (T-087); older ones as in
    `4efcc70`'s HANDOFF.

- **Dead ends:** none.

- **Known red:** none.

- **Checkpoint:** `make quality` exit 0 on `56b3d26`'s tree. Vitest
  "Test Files 58 passed (58)", "Tests 4824 passed (4824)";
  `tools/checks` "Ran 138 tests", OK.

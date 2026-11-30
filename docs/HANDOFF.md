# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T14:24:52+01:00`
- **Describes commit:** `9ee0263` (T-103 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46428296429
  (workflow `quality`, success).

- **Current task:** T-103 (`make mcpb-internal TAG=`: download, check,
  repack), done (2026-11-30). Started from `49e1e23`. Work `f83ae78`,
  `ef86195`, `1ecbb49`, then the handoff commit. Task file "Done" maps
  each acceptance line to its test in `test/mcpb-internal-build.test.ts`,
  lists the mutations and the `make quality` line.

- **Next action:** `/pickup` takes T-098 (1.0.0: version, CHANGELOG,
  tag; first `todo` in row order, depends on T-093, T-094, T-097, T-102,
  all `done`): `docs/tasks/T-098-*.md`.

- **Read before anything else:** T-103 task file "Open doubts": `OUT=`
  is a new required variable with `TAG`; a signed public bundle would be
  refused (matters for T-104 only if 1.0.0 were signed).

- **Reviews:** R1 = `f83ae78`.
  - Full round `49e1e23..f83ae78`. A first dispatch with a bare
    `git diff` file was a red gate (`compliance-reviewer`: "task file not
    found"); the other two were stopped before reporting; all three
    dispatched again with the framed diff file; all four quotes matched
    for all three. `compliance-reviewer`: wireframes `none`.
    `code-reviewer`: 2 medium (staged-copy test could not fail; repack
    entry guard untested), 3 low (OUT left on a late refusal; stale
    `overview.md`; `zip.ts` header). It made three read-only `grep` Bash
    calls against instructions. `security-reviewer`: 3 low (OUT resolved
    two ways; cleanup gap; OUT mode), 1 info (no download size limit).
    All fixed in `ef86195` except the size limit (parked).
  - Scoped round `f83ae78..ef86195`, all three, framed diff file, all
    four quotes matched. `compliance-reviewer`: none. `code-reviewer`:
    none to take, four parked (no Bash call). `security-reviewer`: one
    fail-open (a pack writing part of OUT then returning false left OUT),
    fixed in `1ecbb49`, unreviewed (rule 9; owner chose `/handoff`);
    two parked.

- **Proposed plan changes:** carried, none new: T-105 (2026-11-30),
  T-101 (2026-11-27).

- **Open doubts:**
  - `1ecbb49` reviewed by no round.
  - "Through `make mcpb-internal TAG=`" tested at `buildInternal` with
    TAG set plus by-hand `make` runs; no test spawns make.
  - Carried: `812dcf8` reviewed only in T-097's scoped round;
    `LC_ALL=C` and `GIT_DISCOVERY_ACROSS_FILESYSTEM=1` untested (T-095);
    `attach` and `publish`'s recheck first run at the first `v*` tag
    (T-098); `.claude/commands/handoff.md` hash differs from
    `.faigo.json`; `fwd_emails` before T-098 (T-100); send RFC's stale
    A-lines (T-087, T-100); public note to ticket CCs (T-087); T-102's
    post-scoped-round decode fix, unreviewed, owner judges.

- **Dead ends:** the bare-diff first review dispatch (above).

- **Known red:** `release.yml` `dry-run` on `workflow_dispatch` (run
  46403091149): npm refuses 0.3.1, already published. Accepted by the
  owner 2026-11-30; not in `make quality`.

- **Checkpoint:** `make quality` exit 0 on `1ecbb49`: Vitest
  "Test Files 62 passed (62)", "Tests 4961 passed (4961)";
  `tools/checks` "Ran 159 tests", OK; gitleaks Passed.

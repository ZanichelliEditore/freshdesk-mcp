# T-101 — RFC amendment (A4 accepted) and drop the ticket-CC sentence from the send tools' text

- **Type:** build
- **Phase:** M3
- **Status:** done (2026-11-30)
- **Depends on:** T-100
- **Created:** 2026-11-30

## Goal
RFC `2026-11-26-send-safety-core` records the owner's acceptance (2026-11-27)
of ticket CCs copied by Freshdesk as standard behaviour, and the sentence
"Freshdesk may also copy the ticket's existing CC addresses, which this tool
does not check." is gone from `reply_to_ticket`'s and `add_public_note`'s
descriptions, the shared "Not sent" text, README and the operator guide.

## In scope
- A dated "Amendments" entry in `docs/rfc/active/2026-11-26-send-safety-core.md`,
  in the form of the 2026-11-26 OD-27 408 entry, with the owner's answers of
  2026-11-30 (`/decompose T-101`):
  - A4 accepted (owner, 2026-11-27) as standard Freshdesk behaviour; the
    warning text dropped from both send tools that carried it.
  - `fwd_emails` (a forward's recipients, possibly copied on a later reply)
    covered by the same acceptance; no test run.
  - Threat 3, OD-21, OD-26, OD-27's "Not sent" bullet, "SPEC wording at
    acceptance" and Consequences keep the recipient fact, marked accepted;
    only the sentence's appearance in tool text is dropped.
  - "Rows this RFC governs": T-101 supersedes the CC-sentence clause of
    T-083, T-084 and T-088 (their `done` lines stay as history).
  - "The core is unchanged"; alternatives rejected (keep the warning; list
    or refuse the ticket's CCs, OD-21 (b) and (c)).
  - OD-21's "(c) remains the change to make if T-087 or use shows the
    copies matter" (RFC `:282-284`): T-087's A4 run showed the copy, so
    the condition was met; the owner declined (c) on 2026-11-27. The clause
    is reworded to say so.
  - The residual risk, stated: with the sentence gone, the person approving
    a reply or public note gets no prompt that off-list ticket CCs (and
    `fwd_emails`) may also receive the body; this widens threats 1 and 2
    (a steered body, or "always allow", reaches every ticket CC unseen).
  - The RFC body's "API assumptions, all unchecked" header (`:65`) replaced
    by a dated line pointing to the results: A1 to A6 to T-087's task file,
    A5/OD-29 to T-100's, yes/no only, no account value; the Amendments
    entry lists this body edit.
- SPEC §8.2 (`SPEC.md:289`, `:291`) and §9 (`:335`): the recipient fact marked
  accepted (owner, 2026-11-27).
- Code: delete `EXISTING_CC` and its use in `src/tools/confirm.ts`; the
  sentence in `src/tools/toolsets/send/reply-to-ticket.ts:67` and
  `src/tools/toolsets/send/add-public-note.ts:70`; their comments
  (`confirm.ts:13-14`, `add-public-note.ts:21`).
- Tests first, shown failing: the sentence absent from the "Not sent" text and
  both listed descriptions; every other sentence kept.
- Tests: `test/tools/confirm.test.ts:100-102` (the "carries OD-21's CC
  sentence" case flips to absent) and `:104-106` (the forward case keeps
  asserting absence, the `CC_SENTENCE` constant at `:10-11` inlined or kept
  as the test's own literal); `test/tools/send/reply-to-ticket.test.ts:154`,
  `:533-540`; `test/tools/send/add-public-note.test.ts:163`, `:461`. A grep
  of `test/`, `scripts/` and `tools/` at `/decompose` (2026-11-30) found no
  other file holding the sentence.
- A new assertion in `add-public-note.test.ts`'s description case (`:451`):
  `expect(description).toMatch(/Freshdesk automations may act on the note/)`,
  added (not flipped), green before and after; it guards the sentence that
  shares `add-public-note.ts:70`'s string with the CC sentence.
- Docs: `README.md:157`, `:163`; `docs/guida-operatore.md:126-127`;
  `docs/architecture/overview.md:42`, `:57`, `:59`; `docs/tool-catalogue.md:49`;
  `CHANGELOG.md` "Unreleased"; a dated pointer under T-100's `fwd_emails` doubt.

## Out of scope
- Any change to `src/core` (the write path, AGENTS.md rule 1): the change is
  text only; `src/tools/confirm.ts` imports nothing from `src/core/`.
- `forward_ticket`'s text (it never carried the sentence).
- T-086's smoke guard on ticket CCs and `fwd_emails`, and SPEC §11's
  "no ticket-level CC" test-ticket line: unchanged.
- T-105 (never "always allow" for `write`).

## Spec sections to read
- SPEC.md §8.2
- SPEC.md §9

## Files expected to change
- `docs/rfc/active/2026-11-26-send-safety-core.md`
- `SPEC.md`
- `src/tools/confirm.ts`
- `src/tools/toolsets/send/reply-to-ticket.ts`
- `src/tools/toolsets/send/add-public-note.ts`
- `test/tools/confirm.test.ts`
- `test/tools/send/reply-to-ticket.test.ts`
- `test/tools/send/add-public-note.test.ts`
- `README.md`, `docs/guida-operatore.md`, `docs/architecture/overview.md`,
  `docs/tool-catalogue.md`, `CHANGELOG.md`
- `docs/tasks/T-100-a5-follow-up.md`, `docs/tasks/PLAN.md`, this file

## Wireframes
`none`

## Acceptance
Base: `2908b15` (the `/decompose T-101` commit).

- The RFC's dated "Amendments" entry with every In-scope bullet above
  (A4 and `fwd_emails` accepted, the recipient fact kept and marked
  accepted, (c)'s condition met and declined, the residual risk widening
  threats 1 and 2, the core unchanged, alternatives rejected, the
  `:65` header replaced by the results pointer); SPEC §8.2 (`:289`, `:291`)
  and §9 (`:335`) marked accepted; T-100's `fwd_emails` doubt carries a
  dated pointer to the amendment; `rfc-reviewer`'s findings resolved.
- Tests written first and shown failing on exactly
  `confirm.test.ts:100-102`, `reply-to-ticket.test.ts:154`, `:533-540`,
  `add-public-note.test.ts:163`, `:461`: each asserts "existing CC" is
  absent from the "Not sent" text and from both listed descriptions, while
  the note still starts `Ticket ${id}: check with the user that ticket
  ${id}`, each description still starts "First check with the user that
  ticket_id is the ticket they mean" and keeps "Never choose 'always allow'
  for this tool" and "Freshdesk automations may act on the reply/note", and
  the note's requester-visibility sentence stays;
  `test/tools/send/forward-ticket.test.ts` unchanged; the note's
  automations sentence asserted by a new line in `add-public-note.test.ts`
  (`:451` case), green before and after the change.
- `grep -rn "existing CC" src/ README.md docs/tool-catalogue.md
  docs/architecture/overview.md` prints nothing (`test/` is left out: its
  absence assertions, `forward-ticket.test.ts:162` among them, hold the
  phrase); "in copia (CC)" and any
  other mention of ticket CCs are gone from `docs/guida-operatore.md`
  (read, not only grepped), while README (`:155`) and the guide (`:192`)
  still say a reply goes to the requester, without "only".
- `git diff --stat 2908b15..HEAD -- src/core` and `git diff --stat --
  src/core` both print nothing, run after the last commit.
- `make quality` green.

**Steps:**
1. Amendment, SPEC markings, T-100 pointer; `rfc-reviewer`. Verify: findings
   resolved; diff touches `docs/` and `SPEC.md` only. Commit.
2. Flip the assertions listed above. Verify: `make test` red on exactly
   those.
3. Delete `EXISTING_CC` (`confirm.ts:19-20`) and its push (`:57`), the two
   description sentences (`reply-to-ticket.ts:67`, `add-public-note.ts:70`,
   keeping the automations sentence they share a string with) and update
   the comments (`confirm.ts:13-14`, `add-public-note.ts:21`). Verify:
   `make test` green, `src/` grep empty.
4. README, guide, overview, catalogue, CHANGELOG "Unreleased". Verify: doc
   grep empty, guide read.
5. Three reviewers in parallel, then `make quality`. Verify: green, both
   `src/core` diffs empty.

**Split point:** if the session runs long, stop after step 1 (amendment
committed). T-101 then closes on the first bullet, the `src/core` line and
`make quality`; steps 2 to 5 and the second, third and fourth bullets become
T-107 "Drop the ticket-CC sentence from the send tools' text and user docs"
(`build`, depends on T-101).

---
*Filled at `/handoff`:*

## Done
- Status `done (2026-11-30)`. Base of the session: `aa21a82`.
- `71a6e1e`: RFC `2026-11-26-send-safety-core` "Amendments" entry of
  2026-11-30 (every In-scope bullet), the "API assumptions" pointer
  (A1 to A6, A5/OD-29), threat 3, OD-21 (c), OD-26, OD-27, "SPEC wording",
  "Rows this RFC governs", Consequences marked; SPEC.md `:289`, `:291`,
  `:335` marked accepted; T-100's two doubts closed with dated pointers.
  `rfc-reviewer` (2026-11-30): no high, two medium, four low, all resolved
  by wording, recorded in the RFC's "Review".
- Tests first, shown red before the source change (same session,
  `npx vitest run test/tools/confirm.test.ts test/tools/send/`: "Tests
  6 failed | 119 passed (125)"), on exactly:
  `test/tools/confirm.test.ts` "$tool: no CC sentence" (reply, note),
  `test/tools/send/reply-to-ticket.test.ts` Not-sent and description
  cases, `test/tools/send/add-public-note.test.ts` Not-sent and
  description cases; `forward-ticket.test.ts` unchanged and green.
  `add-public-note.test.ts` new assertion
  `/Freshdesk automations may act on the note/`, the phrase present in
  `add-public-note.ts:70` before the change, green after.
- `ca9dc60`: `EXISTING_CC` and its push removed from
  `src/tools/confirm.ts`; the sentence removed from
  `reply-to-ticket.ts` and `add-public-note.ts` descriptions, comments
  updated; README, `docs/guida-operatore.md` (read), overview, tool
  catalogue, CHANGELOG "Unreleased". Then 125 passed.
- Handoff commit: review fixes, `confirm.test.ts` reply/note case now
  asserts the exact note (ticket-id sentence then SPEC §9's), RFC lines
  re-wrapped.
- `grep -rn "existing CC" src/ README.md docs/tool-catalogue.md
  docs/architecture/overview.md`: nothing. `git diff --stat 2908b15..HEAD
  -- src/core` and `git diff --stat -- src/core`: nothing.
  `make quality` exit 0: Vitest "Tests 4965 passed (4965)",
  `tools/checks` "Ran 159 tests", OK; gitleaks Passed.

## Dead ends
- First reviewer dispatch with a plain `git diff` file, not the
  `/handoff` format: compliance "task file not found", code and security
  unable to quote the frame (red gates); redone with the recipe's file.

## Open doubts
- Operator docs no longer name ticket CCs at all: the preview's
  recipient list reads as complete while ticket CCs and `fwd_emails` may
  also receive the mail (security-reviewer, low; the residual risk the
  owner accepted, RFC "Amendments" 2026-11-30). Owner reopens it or not.
- Whether a public note notifies ticket CCs, and whether a reply copies
  `fwd_emails`: still not tested, accepted on the same terms.

## Context pressure
ok

## Next action
none

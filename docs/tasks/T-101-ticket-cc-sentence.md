# T-101 — RFC amendment (A4 accepted) and drop the ticket-CC sentence from the send tools' text

- **Type:** build
- **Phase:** M3
- **Status:** todo (2026-11-30)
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
  - The "API assumptions, all unchecked" header replaced by dated yes/no
    pointers: A1 to A6 to T-087's task file, A5/OD-29 to T-100's. No account
    value.
- SPEC §8.2 (`SPEC.md:289`, `:291`) and §9 (`:335`): the recipient fact marked
  accepted (owner, 2026-11-27).
- Code: delete `EXISTING_CC` and its use in `src/tools/confirm.ts`; the
  sentence in `src/tools/toolsets/send/reply-to-ticket.ts:67` and
  `src/tools/toolsets/send/add-public-note.ts:70`; their comments
  (`confirm.ts:13-14`, `add-public-note.ts:21`).
- Tests first, shown failing: the sentence absent from the "Not sent" text and
  both listed descriptions; every other sentence kept.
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
The RFC's dated "Amendments" entry as above, with `rfc-reviewer`'s findings
resolved; tests written first and shown failing: `test/tools/confirm.test.ts`,
`test/tools/send/reply-to-ticket.test.ts` and
`test/tools/send/add-public-note.test.ts` assert "existing CC" is absent from
the "Not sent" text and from both listed descriptions, while the note still
starts `Ticket ${id}: check with the user that ticket ${id}`, each description
still starts "First check with the user that ticket_id is the ticket they
mean" and keeps "Never choose 'always allow' for this tool" and "Freshdesk
automations may act on the reply/note", and the note's requester-visibility
sentence stays; `test/tools/send/forward-ticket.test.ts` unchanged;
`grep -rn "existing CC" src/ README.md docs/tool-catalogue.md` prints nothing
and "in copia (CC)" is gone from `docs/guida-operatore.md`, while README and
the guide still say a reply goes to the requester; T-100's `fwd_emails` doubt
carries a dated pointer to the amendment; `git diff --stat main -- src/core`
prints nothing; `make quality` green.

**Steps:**
1. Amendment, SPEC markings, T-100 pointer; `rfc-reviewer`. Verify: findings
   resolved; diff touches `docs/` and `SPEC.md` only. Commit.
2. Flip the assertions (`confirm.test.ts:11`, `reply-to-ticket.test.ts:154`,
   `:539`, `add-public-note.test.ts:163`, `:461`). Verify: `make test` red on
   exactly those.
3. Delete the constant, its use, the two sentences and the comments. Verify:
   `make test` green, `src/` grep empty.
4. README, guide, overview, catalogue, CHANGELOG. Verify: doc grep empty.
5. Three reviewers in parallel, then `make quality`. Verify: green, `src/core`
   diff empty.

**Split point:** if the session runs long, stop after step 1 (amendment
committed). Steps 2 to 5 become T-107 "Drop the ticket-CC sentence from the
send tools' text and user docs" (`build`, depends on T-101).

---
*Filled at `/handoff`:*

## Done
Commits and tests, not narration.

## Dead ends
none

## Open doubts
none

## Context pressure
low | ok | tight | overflowed — and, if tight or overflowed, how it should
have been split.

## Next action
Only if the status is still `doing`: the exact first step for the next
session.

# S4 arm D, rules and embedding step: hand-off of builder 1 (2026-12-24)

W = /Users/oobi/Documents/issue-laws-work. L = /Users/oobi/Documents/errand-lang/build/langc.
Reason of the stop: the hook `[sub-budget]` (7 calls, 129150 ctx) denied 4 Write calls and 1 `langc run`. This file replaces W/S4-D-RULES-NOTES.md, which is not written.

## State: nothing is built
- NOT WRITTEN: W/s4-d-rules.lang, W/s4-d-rules-laws.lang, W/s4-d-near.lang, W/s4-d-gate.lang.
- NO RECORD: red-rules.json, green-rules.json. No `langc check`, no `langc run`, no `dry` was started. No law is checked.
- Drafts (stub rules, 14 laws, gate, probe) are in the denied Write calls of my transcript, never checked:
  /Users/oobi/.claude/projects/-Users-oobi-Documents-claude7/f3c270de-eda8-4044-8ef9-0e4f532c65f2/subagents/agent-ac385ccf32f7d057e.jsonl (use the LAST Write of each path). There is no draft of s4-d-near.lang and none of the real rule bodies.

## Facts that I read in the pattern files
- The chat template is part of the prompt text (`promptA3`, W/s4-a3.lang line 155). Place of the block: directly after `<|im_end|>\n<|im_start|>user\n`, before the line `1: ...` of the real issue. I saw the mark in the prompt of georust-wkt-169; the count in the other 5 prompts is not checked.
- `promptA3` writes the issue with `numbered` (from W/issue-laws.lang).
- `whenQuiet` in W/s4-b-rank.lang has the limit 8.00. Arm D needs its own wait step with `isBelow 1000 (loadOf t)`. Reuse `Look, laterLook, lastLook, WaitStep, startNow, lookAgain, giveUp, lookCmd, pauseCmd, pauses, withSmall`. Wait before the new directory is made.
- `withVectors backend dir messages k` in W/s4-b-embed.lang has the backend as a parameter: `dry` can give a fake one (`/bin/cat` of a prepared file, 768 numbers for each message, 7 decimals). `newDir` refuses a directory that exists. Each process needs an entry budget of 4400000 or more; W/s4-b-rank.lang uses 64000000.
- Long texts in arm B: a message of more than 2000 characters (prefix included), a blank text, a text with `<#sep#>`, or more than 256 messages is REFUSED, not cut (`sendable`). Arm B sends each cited non-blank line of the issue as its own query, never the whole issue.

## Requirements from the coordinator that came during the work (open)
1. Number the lines of each example issue with the same function as the real issue (`numbered`), blank lines included, and have a law for it. Draft: `lawSameNumbers` compares with the output of `promptA3` itself.
2. `{"claims":[]}` is a legal answer (2 of the 12 examples). It is not a refusal.
3. An example text with `<|im_start|>` or `<|im_end|>` must not get into the block. Draft: refusal `markInside` for each text with `<|im_`.

## Design of the drafts
- `ShotNames` and `ShotExamples` are products of three parts (far, middle, near), thus exactly 3 is in the type. The other domain types are aliases of Text or Int: I saw no nominal type for these in the pattern files.
- `promptD : Prompt -> ShotExamples -> Built`, `Built = Sum PromptFault Prompt`. Faults: `noPlace` (the mark is there 0 or 2 times), `markInside`, `backslashInside`. The result is compared with the A3 prompt after `withoutBlock`.
- `nearest : OrderList -> Scores -> Nearest`. Faults: `fewExamples, missingScore, doubleName, strangeName`. Put the scores in ORDER.txt order, then `rankOf` (equal scores keep the list order).
- `shownNear` and `readNear`: the lines `RANK NAME SCORE` of near/ISSUE.txt.
- Laws: lawPlace, lawRemoval, lawSameNumbers, lawShotText, lawNoPlace, lawMarkInside, lawBackslash, lawNearestLast, lawTie, lawExactlyThree, lawNearText, lawExamplesFor, lawOrderFile, lawLimitD.
- Gate: each law alone against a copy of the rules with one wrong definition; the refusal must name the law. The wrong lines need these one-line definitions in the rules: blockOf, isRestored, hasSameTurns, guarded, issueLines, shotText, cutAt, shotsAt, nameAt, selected, orderedScores, scoresNamed, scoredLines, exampleFor, isOrder, loadLimitD.
- Names for a runner (planned, not on disk): armD, examplesRoot, nearRoot, requestsD, runRootD, orderFile, exampleIssueFile, exampleAnswerFile, nearFile, orderOf, readNear, nearest, examplesFor, promptD, withoutBlock, isQuietD.

## Not certain: check before use
- I did not read the definitions of `numbered` and `sanitize`. If `sanitize` removes lines, or a final newline gives one more number, the line numbers in answer.json must agree with the cleaned text.
- The drafts guess the names `noSites`, `LineNo` (issue-laws.lang) and `seconds` (s4-e-run.lang), and the value `noCandidatesA3`.
- The lengths of the 6 development issues are unknown. If one is over the limit, the whole-text form is refused and the coordinator must select the form (for example lines, as in arm B, with a rule that joins their scores).
- An answer.json with a `"` inside a field has `\"`, and the backslash guard refuses it. The example set must not have one.

## Next steps
1. Write the four files from the drafts, stubs first, and the probe script W-external at /private/tmp/claude-501/s/388722173660/scratchpad/arm-d/probe.lang (or the scratchpad of the new session; change `scratchD` in the gate also).
2. `L run PROBE main`: sizes of the 6 issues, mark and backslash counts of the 6 prompts, the definitions named above, and RED against the stubs.
3. Real bodies, then `L run W/s4-d-gate.lang all`: check, RED (W/evidence/s2/arm-d/red-rules.json), GREEN (green-rules.json), `dry`. Never start `embed`.
4. Write W/S4-D-RULES-NOTES.md (at most 60 lines).
Give the next builder a larger budget: reading the pattern files took about 97000 tokens of context here. The facts above replace most of that.

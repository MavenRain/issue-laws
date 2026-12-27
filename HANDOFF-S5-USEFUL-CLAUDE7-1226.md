# issue-laws S5: three small steps, then the 24 runs (claude7, 2026-12-26, late evening)

This file continues S5-RUNS-CLAUDE7-1226-HANDOFF.md. Steps 3 and 4 of that file are done, except for the steps below. Its "Do not" part stays in force.
W = /Users/oobi/Documents/issue-laws-work. S = /private/tmp/claude-501/s/150200000714/scratchpad (can be gone after a restart).

## State

- The 24 runs are NOT started (out/s5-test does not exist). HEADERS.sha256 and headers/s2-test.json agree. The USER committed the earlier S5 work as ea7e44c. The work of this file is STAGED, not committed. No ctxcat review.
- `dropWords` (s5-fetch-rules.lang) is repaired and checked: flows/s5-useful/HANDOFF-drop.md. s5-fetch-test.lang: exit 0, no FAIL (label main-drop-1226). 0, 40 and 1000 words right. Old and new are the same on lists of 0 to 12 words. Right verdicts on a real `tar -tvz` listing with long names. Not done: a wide comparison of made-up link lines (RUN_OOM in the comparison program). By the diff, the link rules did not change.
- "Useful": s5-useful-rules.lang, s5-useful.lang, s5-useful-test.lang. The rule R1 to R10 is in flows/s5-useful/useful-build.txt, fixed before any result. No checker gave PASS (budget hooks stopped each one).
- Three faults found and corrected: an empty source directory passed R8; a cut table was counted; then the new guard was too strict for georust-wkt-169, whose harnesses use the parent of geo (`isShared`, `ownIn`, law first).
- LAST FULL SEQUENCE on the final text (flows/s5-useful/tools/finish-round7.lang, job-d89568e0-34): ALL STEPS EXIT 0. Positive control, built new: filter A2 13 laws, 6 useful, 1, 0, 6; filter of arm A 11 laws, 4 useful, 1, 0, 6. Comparison with the saved arm-a3 tables, cut tables (4 pass, 0 fail), missing, refusals, kept: exit 0. `s5-run.lang check` exit 0 (82 + 89 files).
- That tool prints nothing for the mutation step: the third argument of `bytesSlice` is probably an end and not a length, so `tail` gives an empty text. Read the files MUTATE.mutate-flat-NAME.txt.

## Mutations on the final text

| Function | Result |
|---|---|
| selected, groupOf, groupsHold, startOf, isOfRev | all killed |
| sourcesHeld, sourcePathsIn, startsWith, sameLines | 1 survivor each, `intEq` to `intLe` against 0 on a length or a position. It cannot be below 0, so the edit changes nothing |
| tableHolds | 1 survivor, `intEq` to `intLe` on the two lengths. A REAL gap of the law: two equal makers and one line. In a real table each line has its own binary name (u5_0, u5_1), so it cannot occur there |
| rateOf, isKeptBy, distinctNames, timesWritten, isShared, ownIn | no result (exit 2 was seen for the first two): not a pass. Other evidence: the two rates of the positive control; the R6 case with one issue two times; the cut tables; the three new cases of `lawSourcePaths`, which the old code failed |

## Next: do 1 to 4 BEFORE the runs

The positive control and the tests refuse to start when out/s5-test exists, so the code cannot be tested in the usual way after the runs start.

1. Q1 below. When the USER has answered: law first, then the change in `withClaims`, then a test for each of the two cases (time-out, no list of claims).
2. Add to `lawTableHolds` the case "two equal makers, one line" (must be false), and see that `repair-mutate` kills the edit.
3. A made-up test with two control laws for one issue: the development control has one law for each issue only.
4. Correct `tail` in finish-round7.lang, then start it again with three NEW paths, in the background.
5. Stage by name, then ask the USER to start the 24 runs (the command is in S5-RUNS, step 1, load below 10.00).

## Question for the USER, before the runs

- Q1. A run that ends with a time-out or without a list of claims: now the entry refuses the count of ALL issues. Recommendation: count it as 0 laws and name it in the output, for both filters. Limit: such a run then does not lower the rate, and the report must say so. No answer yet.

## For the report and for the step after the runs

- "Not evaluable" can be larger than in the development measure: s3-run.lang:55-56 puts a 10 s time-out and each failed build there. The meaning of useful and the number of laws do not change.
- The control table does not stop the measure on the test issues (R7, a choice of the main session, told to the USER). Look at it before the entry `laws`: a crate that is missing for the offline build shows there.
- The step that gets the fix sources must also make crates/NAME/harness-fix, or R8 refuses. R8 does not see a source that is only half unpacked, so the unpack step must check that.
- Each build has a limit of 220 s. A slower first build stops the entry. Finished issues stay; go on with `control NAME` and `laws NAME`.
- s5-compile*.lang and s5-headers.lang were changed at 19:17 to 19:30, after the freeze (15:04) and before the commit ea7e44c. The frozen header file did not change. The tests were not run again on that text in this session.

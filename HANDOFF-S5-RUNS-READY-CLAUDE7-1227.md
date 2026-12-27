# issue-laws S5: ready for the 24 runs (claude7, 2026-12-27)

This file replaces the state and the "Next" list of HANDOFF-S5-USEFUL-CLAUDE7-1226.md. Its part "For the report and for the step after the runs" and the "Do not" part of S5-RUNS-CLAUDE7-1226-HANDOFF.md stay in force.
W = /Users/oobi/Documents/issue-laws-work

## State

- The three steps before the runs are done. The 24 runs were NOT started when this file was written (out/s5-test did not exist). All work is STAGED, not committed.
- DECISION OF THE USER, 2026-12-27 (closed): a run that ends with a time-out, or whose output has no list of claims, counts as 0 laws for both filters, and the output names it with the reason. Such a run does not lower the rate, and the report must say so and give the number of such runs.
- Every other end of a run (another exit code, a signal, not started, a full output cap, an unknown text) still stops the count. The table of all texts is in flows/s5-useful/HANDOFF-badrun.md.
- Correction to the earlier hand-off: the old code already counted a time-out as 0 laws, without a name. Only a missing list of claims stopped the count.
- Full sequence on the final text (flows/s5-useful/tools/finish-round7.lang, job-d89568e0-36): ALL STEPS EXIT 0. Positive control, built new: filter A2 13 laws, 6 useful, 1, 0, 6; filter of arm A 11 laws, 4 useful, 1, 0, 6. Comparison with the saved arm-a3 tables, cut tables, missing sources, refusals, kept: exit 0. badRuns 29 pass, 0 fail. twoControls 1 pass, 0 fail. `s5-run.lang check` exit 0 (82 + 89 files).

## What is not proved

- No full independent check. The two checkers of wf_ca3ac21d-7d5 ended INCOMPLETE with no fault found, because a hook stopped them. One of them gave the lead to a real fault: for a bad run the new code did not compare the candidates with the prepared a3.json. The main session added two tests (both failed first) and repaired it in `withClaims`. No ctxcat review.
- repair-mutate gives exit 2 ("no supported mutation") for the class functions of a run (runClass, answerClass, failCause, otherEnd, numberAfter, zeroText, failText). That is not a pass. In place of it: 11 mutants written by hand, all refused by the laws (tools/hand-mutants.lang).
- The same exit 2 is the reason for "no result" of the older functions rateOf, isKeptBy, distinctNames, timesWritten, isShared and ownIn. The other evidence for them is in the table of the earlier hand-off.
- Survivors, one each: `badRunsText` (new), and `sourcesHeld`, `sourcePathsIn`, `startsWith`, `sameLines` (the same four as on 12-26): `intEq` to `intLe` against 0 on a length or a position that cannot be below 0, so the edit changes nothing. `tableHolds` is now all killed, 7 of 7. Results: flows/s5-useful/results/mutate-1227/.
- `twoControls` leaves the programs u5k_e9_f0 and u5k_e9_f1 in crates/ron-rs-ron-599/harness-parent and harness-fix. No real run uses these names.

## Next

1. The USER starts the 24 runs in a normal terminal window, at a load below 10.00:
   `/Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s5-run.lang runs`
   Exit 3 = start again later. Exit 1 = stop and look. After the start, the tests and the positive control refuse, and no rule may change.
2. STEP 0 of the next session: are the runs not started, at work, or ended, and with which exit? Compare `shasum -a 256` of headers/s2-test.json with evidence/s2/test/HEADERS.sha256. At work: change nothing and start no build. Exit 1: look for the cause and report it before any other step.
3. After exit 0: `s5-run.lang` entry `laws`, then step 5 of S2-PROMPT.md.
4. "Useful": get the fix sources, unpack them and make crates/NAME/harness-fix (limits in HANDOFF-S5-USEFUL-CLAUDE7-1226.md). Then the entries of s5-useful.lang in this order: `dry`, `control`, `laws`, `sum`. Look at the control table before `laws`.

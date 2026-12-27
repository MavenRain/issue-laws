# S5 "useful", bad runs: steps 1 to 4 DONE after round 3 (2026-12-27)

W = /Users/oobi/Documents/issue-laws-work, S = /private/tmp/claude-501/s/924397455208/scratchpad.
`git -C W diff` shows this work. New files, not tracked: flows/s5-useful/tools/expected-two.json, flows/s5-useful/tools/hand-mutants.lang, this file. finish-round7.lang was not started. out/s5-test was absent at the start of round 3.

## The group of each text of run.txt (`runClass`, s5-useful-rules.lang section 9)

| run.txt | Group |
|---|---|
| `exit 0\n`, claims array (also empty) | normal |
| `exit 0\n`, no claims array, cut JSON, no JSON, empty output, not UTF-8 | 0 laws: no list of claims |
| `timed out\n`, any output | 0 laws: a time-out |
| `exit N\n`, N not 0 | refuses: exit code N |
| `killed by signal N\n` | refuses: signal N |
| `cannot start\n` | refuses: the program did not start |
| `over the output cap\n` | refuses: the output went over the cap |
| each other text | refuses: run.txt has an unknown text |
| no run.txt, or an empty one | refuses in `runHeld` (R8) |
| no model.json | refuses: cannot read (also for a time-out; s5-run.lang saves model.json before run.txt) |

By a run in round 2: the old code already counted a time-out as 0 laws, without a name. Only a missing claims array refused.

AFTER ROUND 3 (main session): for a bad run `withClaims` did not compare the candidates with the prepared a3.json. Two cases were added to `stopCases`; both failed first. After the repair badRuns gives 29 pass, 0 fail, and finish-round7.lang gives exit 0 in all steps on the final text. The numbers below are those of round 3.

## Tests (all in s5-useful-test.lang, all run in round 3)

| Entry | Result | When |
|---|---|---|
| badRuns | 27 pass, 0 fail | on the final files |
| twoControls | 1 pass, 0 fail | before one case was added to `lawTwoHeld` |
| kept | 1 pass, 0 fail | same |
| refusals | 25 pass, 0 fail | same |
| missing | 10 pass, 0 fail | same |
| devSum, then devSame, on a copy of results/dev without RATE.txt | exit 0; 13 pass, 0 fail | on the final files |
| s5-run.lang check | exit 0 | after the last change |

The first run of badRuns gave 26 pass, 1 fail. The fault was in the test: `ratesIn` looked for "filter A", and the second rate line says "filter of arm A". It now looks for "filter " and still needs exactly two lines.
`langc fmt --check` passes for s5-useful-rules.lang and s5-useful.lang. s5-useful-test.lang failed it before this work. It was not run again for hand-mutants.lang after its last edit.

## Mutations

repair-mutate:

- tableHolds: all killed, 7 of 7 (this includes `intEq` to `intLe` on the lengths).
- twoHeld: all killed, 5 of 5.
- ownLine: 1 survivor (`false` to `true` for a line that is not there). The case was added to `lawTwoHeld`; now all killed, 1 of 1.
- badRunsText: 2 of 3 killed. The survivor is `intEq` to `intLe` on "length = 0". It is equivalent: the length is a Nat, so it is never below 0.
- runClass, answerClass, failCause, otherEnd, numberAfter, zeroText, failText: EXIT 2, NOT A PASS. The text is "repair workflow: no supported mutation in the selected scope", for both copy forms.
- sameLines (older code, not changed here): 3 of 4 killed, 1 survivor. Not examined. OPEN.

For the seven functions with exit 2, tools/hand-mutants.lang has 11 mutants written by hand: 11 refused by the named law, 0 accepted.

## Step 3: what stays in W/crates

`twoControls` left u5k_e9_f0 and u5k_e9_f1 in crates/ron-rs-ron-599/harness-parent and harness-fix: src/bin/NAME.rs, and the built files in target/debug. E9 is in no real expected file, so no real run uses these names. u5k_e1_f0.rs still has its date of 12-26. The tables are in S/two-1.

## Step 4

The third argument of `bytesSlice` is an end. `lawTail` refused the old `tail` and passes now. `steps` starts `badRuns` and `twoControls`. record.lang was not changed: it does not compare RATE.txt. `devSame` compares the two rate lines and passes with the new line of B2.

## Calls for a checker (mcp__langc__run, timeout 600; each directory must be new)

- W/s5-useful-test.lang: badRuns [S/chk-bad]; twoControls [S/chk-two] (builds, needs 31 GiB free); kept; refusals [S/chk-ref]; missing [S/chk-src]
- W/flows/s5-useful/tools/mutate-useful.lang, entry only: [S/chk-m1, tableHolds, badRunsText]; [S/chk-m2, twoHeld, ownLine]. A name that is not in `targets` is ignored with no message.
- W/flows/s5-useful/tools/hand-mutants.lang, entry main: [S/chk-hand]
- W/s5-run.lang, entry check, no arguments

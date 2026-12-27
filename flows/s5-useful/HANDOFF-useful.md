# S5 "useful": hand-off of the builders

## ROUND 7 (this section replaces all state and all steps below)

NOT DONE. The three files changed in round 7 and the tests were not run again: the budget hook stopped the round at 117607 tokens. Each result in R = flows/s5-useful/results is from the files of round 6, except `parents-now.txt`. `out/s5-test` did not exist at the start of the round.

### Changed, for the two faults of the checker "honest"

| Fault or question | Change |
|---|---|
| R8: an empty source directory passed | `revisionHeld` (s5-useful.lang) reads the harness manifest, takes each relative path in it (`sourcePathsIn`, rules section 7) and needs a `Cargo.toml` there that is not empty. It also refuses a harness that uses the source of the other revision. `sourcesOf` is gone |
| R5: `sum` counted a table that was cut | `tableOf` compares each table with the claims that the two filters keep now (`tableHolds`, rules section 6; `makersOf`). Each law must have exactly one line, and the line must be one that `lineOf` can write for it. If not: "STOP R5" |
| two ids with one name | `distinctNames`, used in `selected` (the 19) and in `withGroups` (the 24). One id two times in the 24 rows now refuses |
| `lawsOf` | the line comes from `lawLine`, which `makersOf` also uses. The text of the line must be the same as before. NOT SHOWN by a run |

### Seen in round 7

- `langc check` of s5-useful-test.lang (it imports the other two): exit 0. It is only a type check and the laws, not a test run.
- Refused first with the old code or a stub: `lawSelected` (new case), `lawSourcePaths`, `lawTableHolds`. Then accepted.
- The new guard on the real parent sources: 18 of 18 held (R/parents-now.txt).

### Left, in order. Stop if `out/s5-test` exists

S = /private/tmp/claude-501/s/150200000714/scratchpad, T = W/flows/s5-useful/tools. Start each with `mcp__langc__run`, `timeout_seconds` 600.

1. `T/record.lang` entry `start`, args `S/dev7` (the hook refused it, so S/dev7 does not exist).
2. `W/s5-useful-test.lang` entry `devAll`, args `S/dev7`: the full positive control with the changed files, about 38 builds. If it stops at the time limit, do `devControl S/dev7 NAME` and `devLaws S/dev7 NAME` for each issue that has no table, then `devSum S/dev7`.
3. `T/record.lang` entry `same`, args `S/dev7`: must be 13 pass, 0 fail (R/dev-same.txt, R/dev/).
4. `T/round7.lang` entry `cutTables`, args `S/dev7`: 4 new cases for R5 (R/cut.txt). S/dev7-cut must not exist.
5. `T/record.lang` entry `checks`, args a NEW directory: `missing` now has 10 cases (4 new for R8, 1 new for R6), `refusals` 25, `kept` 1, `s5-run.lang check` exit 0.
6. `repair-mutate` for the new guards, with `lawSelected` (`distinctNames`, and `selected` again because it changed), `lawTableHolds` (`tableHolds`, `timesWritten`), `lawSourcePaths` (`sourcePathsIn`, `isOfRev`, `startsWith`). Add these to `targets` in `T/mutate-useful.lang`, then `T/finish.lang` entry `survivors`. The mutation results of round 5 still apply to `groupOf`, `groupsHold`, `sourcesHeld` and `startOf`.
7. Small: `T/sources-now.lang` imports `sourcesOf`, so it does not compile now. `T/round7.lang` entry `parents` replaces it. The comment above `lawSources` and the entry list in line 3 of the test file do not name `cut`.

### Still open for the checkers

- Equal claims in one issue: `toMeasure` = the laws of A, then those of A2 that are not in A. If A2 keeps one claim two times and A keeps it, the table has it one time. The development measure does the same. Not tested, and no message shows it.
- A source that has its manifests but lost other files (a stopped unpack) still passes R8 and gives "not evaluable". The unpack step must check that it is complete.
- The three points "For the coordinator" in round 6 are still open.

## ROUND 6 (history)

Parts a to e are complete. R = flows/s5-useful/results. `out/s5-test` did not exist at the last check of this round. No build was started, no source and no expected answer was opened.
`s5-useful.lang` and `s5-useful-rules.lang` did NOT change in round 6. `s5-useful-test.lang` has the new section 4b and the new entries `missing T` and `siteSources NAME`. The other tests did not change.

### Seen in round 6, all with the final files

| What | Result | Saved |
|---|---|---|
| `missing` (new, R8) | 5 pass, 0 fail: all there, only the fix source missing, only the parent source missing, only one of the two harness manifests missing | R/missing.txt |
| `refusals` | 25 pass, 0 fail | R/refusals.txt |
| `kept` | 1 pass, 0 fail: A2 13, arm A 11 | R/kept.txt |
| `devSame` on the saved positive control (built in round 4, not built again) | 13 pass, 0 fail | R/dev-same.txt |
| the two rates | A2: 13 laws, 6 useful, 1, 0, 6. Arm A: 11 laws, 4 useful, 1, 0, 6 | R/dev/RATE.txt |
| `s5-run.lang check` | exit 0 (82 + 89 files) | R/s5-run-check.txt |
| the real paths of the 18 issues (`/bin/test -e` only) | all 18: the parent source and its harness are there, the fix source and its harness are not | R/sources-now.txt |
| the real guard `sourceHeld` | mitsuhiko-minijinja-1040: exit 1, STOP R8. ron-rs-ron-599: exit 0, held | R/guard-*.txt |

How `missing` works: `sourcesOf` always starts at W/crates. The name of the made-up issue is `../../../../..` and then the scratch directory, so the test writes nothing in W/crates. The complete case (exit 0) shows that the path is right. `lawUpToRoot` was refused with a stub first.
One attempt with all 30 cases in `refusals` timed out at the limit of `withLong` (220 s). For that reason `missing` is a separate entry. No case was taken away.
To run all again: `flows/s5-useful/tools/record.lang` entry `checks T`, T a NEW directory, `timeout_seconds` 600 (about 5 minutes with `guards` and `same`).

### For the checkers

- In R/kept.txt the words "not measured: the recorded parent already has the correction" are a label of the test (`asOthers`). They are not a statement about the development issues.
- Points 1 and 2 of "For the checkers" of round 5 apply without change. The real entries in R/real-*.txt are from round 4, and `s5-useful.lang` is the same file.
- The mutation results (round 5) are still valid for the rules file. `sameLines` in the test file did not change.

### For the coordinator, to decide BEFORE the first result

1. A run that finished with a time-out or with no claims array: `withClaims` refuses the count of all issues. R1 to R10 do not say what to do with it.
2. A crate that is missing for the offline build becomes "not evaluable" (`evaluate`, not changed because of R4). R8 looks only at the sources and the harness manifests. The control table shows the outcome of each expected law, so look at it before the entry `laws`.
3. The harness of the fix (`crates/NAME/harness-fix`) does not exist for the 18 issues. The step that gets the fix sources must also make it, or R8 refuses.

## ROUND 5 (history)

R = flows/s5-useful/results. SCRATCH = /private/tmp/claude-501/s/150200000714/scratchpad. The budget hook stopped the round at 10 messages.
`s5-useful-rules.lang`, `s5-useful.lang` and `s5-useful-test.lang` did NOT change in round 5. New: `flows/s5-useful/tools/finish.lang` (entries `again`, `hand`, `survivors`). `out/s5-test` did not exist at the start.

### Seen in round 5

| What | Result | Saved |
|---|---|---|
| `devSame`, all 6 issues | 13 pass, 0 fail | R/dev-same.txt |
| `devSame`, first version (before the change of `controlAsSaved`) | 7 pass, 6 fail. All 6 are the control tables, and in each only the last cell is different | R/dev-same-first.txt |
| the two rates | A2: 13 laws, 6 useful, 1 true but silent, 0 wrong, 6 not evaluable. Arm A: 11 laws, 4 useful, 1, 0, 6 | R/dev/RATE.txt |
| `refusals` | 25 pass, 0 fail | R/refusals.txt |
| `kept` | 1 pass, 0 fail: A2 13, arm A 11 | R/kept.txt |
| `s5-run.lang check` | exit 0 (82 + 89 files) | R/s5-run-check.txt |
| `repair-mutate`, second run | killed: selected 5 of 5, groupOf 1 of 1, groupsHold 22 of 22, startOf 1 of 1, sourcesHeld 3 of 4, sameLines 3 of 4 | R/useful-m2.mutate-*.txt |
| the two survivors | in sourcesHeld and in sameLines: `intEq LENGTH 0` to `intLe LENGTH 0`. Equivalent, because a length is never less than 0 | the same files |
| `repair-mutate` for rateOf and isKeptBy | exit 2, "no supported mutation". NOT a pass | the same files |
| mutants by hand for these two | 3 of 3 refused at `lawRates` (count of all laws, groups of all laws, the two filters changed). The file without a change is accepted | R/hand-*.txt |

### Left: one gap in part c (R8)

The case "a complete site stops only at the missing sources" has NO source at all. No test has the parent source present and only the fix source missing, and that is the state that the real site has before the fixes are fetched. `lawSources` has the exit codes `[0, 1]` and `[1, 0]`, but no run shows it with real paths. The real entries stop earlier now (no finished run), so they do not show it.
A made-up site cannot show it: `sourcesOf` uses `harnessOf` with the fixed root W, and a test must not write in W/crates.

1. Write `flows/s5-useful/tools/sources-now.lang` (the hook refused the Write, so it does NOT exist), with the functions of `s5-useful.lang`, only `/bin/test -e`, no source opened:
   - entry `now`: `withIssues (testStudyIn work)`, then for each issue `withExits (sourcesOf (nameOf i))`. Save one line for each issue in R/sources-now.txt. The order of the four codes: parent source, fix source, parent harness, fix harness.
   - entry `guard NAME`: `sourceHeld NAME (told "held: NAME" finished)`.
2. Run `now`. Take an issue with the codes `0 1 ...`. `guard` on it must give exit 1 and `STOP R8`. `guard ron-rs-ron-599` must give exit 0. If no issue has the parent without the fix (the other builder can fetch), write that, and say that the case was not seen.
3. If a harness of a test issue is missing too, write that: then the guard also refuses for that reason, and the case does not isolate the fix source.
4. Run `s5-run.lang check` again (exit 0), then return DONE.

### For the checkers

1. `controlAsSaved` and its law were changed AFTER the first comparison failed. The last cell of a control line is not compared now: the saved table has the words "positive control" there, the new table has the text of the law. Compare R/dev-same-first.txt with R/dev-same.txt.
2. The control laws of the positive control come from `expected-dev.json`, made by hand from saved development tables and records, because the builders must not open `s2-expected.json`. The 13 model laws do not depend on it.
3. Points 1, 3, 4, 5 and 7 of "Points for the coordinator or a checker" below are still open. Point 1 (a finished run with a time-out or no claims array refuses the whole count) and point 4 (a missing offline crate becomes "not evaluable") must be decided BEFORE the first result.

## ROUND 4 (history)

R = flows/s5-useful/results. The budget hook stopped the round at 11 messages.

### Seen in round 4

| What | Result | Saved |
|---|---|---|
| `refusals` | 25 pass, 0 fail (two runs) | R/refusals.txt |
| `kept` | 1 pass: A2 13, arm A 11 | R/kept.txt |
| the four real entries | each exit 1, `STOP R8: mitsuhiko-minijinja-1040 has no finished run. Nothing was counted.` | R/real-dry.txt, real-control.txt, real-laws.txt, real-sum.txt |
| `s5-run.lang check` | exit 0 | R/s5-run-check.txt |
| `devAll` (complete, 6 issues, exit 0) | A2: 13 laws, 6 useful, 1 true but silent, 0 wrong, 6 not evaluable. Arm A: 11 laws, 4 useful, 1, 0, 6. All 6 control laws useful | R/dev/ (tables, records, RATE.txt), copied from SCRATCH/useful-dev |
| `devSame`, FIRST VERSION | exit 1. The control tables of ron and wkt were shown as FAIL, the law table of ron as pass. The other verdicts were cut off and not read | R/dev-same.txt |
| `repair-mutate`, first run | all killed: selected 5 of 5, groupOf 1, startOf 1. Survivors: groupsHold 5 of 22, sourcesHeld 1 of 4. rateOf: exit 2, "no supported mutation", NOT a pass | SCRATCH/useful-m1.mutate-FORM-NAME.txt |

### Changed after these runs, so NOT covered by them

1. `controlAsSaved` and `lawControlAsSaved` (test file). The cause of the FAIL was the comparison: the saved control table has the words "positive control" in its last cell, and the new table has the text of the law. The last cell of a CONTROL line is not compared now. All outcome cells are. The law was changed after the FAIL was seen, so a checker must look at it. The law refused first, then passed. `asSaved` (model laws) did not change.
2. `lawGroupsHold` (rules file) has 5 more cases, for the survivors `intEq` to `intLe`. No function of the rules file changed.
The check of `s5-useful-test.lang` (it imports the two other files) after both changes: exit 0.

### Left, in order

0. `/bin/test -e out/s5-test` must give exit 1. If not: BLOCKED.
1. `flows/s5-useful/tools/record.lang` entry `same`, argument SCRATCH/useful-dev. It must give 13 pass, 0 fail (R/dev-same.txt). No new build is necessary.
2. `mcp__langc__job` id `job-d89568e0-31`: the second run of `repair-mutate`, ROOT = SCRATCH/useful-m2, with `isKeptBy,lawRates` and `sameLines,lawSameLines` added. Expect 0 survivors for groupsHold. Expect one survivor in sourcesHeld (and probably the same one in sameLines): `intEq (length) 0` to `intLe`. It is equivalent, because a length is never less than 0. Copy the result files to R.
3. rateOf has no supported mutation. Do mutants by hand in a scratch copy (SCRATCH/useful-m1-mutate-flat has relative imports). Save each as a new file there. `langc check` must refuse each at `lawRates`: (a) `pair (listLen (filter (isKeptBy f) rs))` to `pair (listLen rs)`; (b) `second r) (filter (isKeptBy f) rs)` to `second r) rs`; (c) in `isKeptBy`, change the two branches. An entry `hand` for this in `record.lang` was planned, but the edits were refused by the budget hook, so it is NOT there.
4. Last: `record.lang` entry `checks` with a NEW directory (SCRATCH/useful-t3), `timeout_seconds` 600. It does `refusals`, `kept` and `s5-run.lang check` again.
Then a to e are complete.

### Notes

- `s5-useful.lang` and `s5-useful-test.lang` check with exit 0. `refusals`: 25 pass, 0 fail. `kept`: A2 13, arm A 11, pass.
- `s5-useful-test.lang` section 7 is new: `asSaved`, `controlAsSaved`, `sameLines` (each law refused with its stub first, then passed) and the entry `devSame OUT [NAME]`: 13 verdicts without NAME.
- `flows/s5-useful/expected-dev.json`: the 6 development control laws, made from `evidence/s2/control/NAME.e1_f0.txt` and `crates/NAME/harness-parent/src/bin/kab3_e1_f0.rs`. `s2-expected.json` was not opened.
- `flows/s5-useful/tools/record.lang`: entries `start OUT`, `refusing`, `checks T`. They save text and exit codes in `flows/s5-useful/results/`.
- `flows/s5-useful/tools/mutate-useful.lang ROOT`: repair-mutate. First run: ROOT = SCRATCH/useful-m1, results `SCRATCH/useful-m1.mutate-FORM-NAME.txt`.
- The positive control: OUT = SCRATCH/useful-dev, `devAll` started in the background in round 4. If it stopped, go on for each issue that has no table with `devControl OUT NAME`, `devLaws OUT NAME`, then `devSum OUT`, then `devSame OUT`.

After round 3, 2026-12-26. In round 3 `out/s5-test` did not exist (`/bin/test -e`, exit 1) and 41 GiB were free.
No build was started. No fix source, no `expected/s2-expected.json` and no output of a model on a test issue was opened. `expected/` was listed (names and sizes only).
SCRATCH = /private/tmp/claude-501/s/150200000714/scratchpad

## State

| Part | State |
|---|---|
| a design | complete, below |
| b `s5-useful-rules.lang` | COMPLETE, not changed in round 3. Check exit 0 in round 2. Each of the 6 laws was seen to refuse with its stub first (only in the record of round 2, no file) |
| c `s5-useful.lang` | DOES NOT CHECK NOW, one known fault (step 1). It checked with exit 0 (2929 typed) before the last 5 edits of round 3 |
| c `s5-useful-test.lang` | WRITTEN, NEVER CHECKED OR RUN. The only check that reached it stopped at the fault of step 1. Expect type errors |
| d positive control | not started, no numbers. Needs `expected-dev.json` (step 4) |
| e `repair-mutate` | not started |
| `s5-run.lang` entry `check` | not run as an entry. The real `dry` did the same frozen check and it passed (82 + 89 files) |

Seen in round 3, BEFORE the last 5 edits, so run them again:
- `s5-useful.lang` entry `dry`: exit 1, the two frozen lists passed, then `STOP R8: mitsuhiko-minijinja-1040 has no finished run. Nothing was counted.`
- `s5-useful-test.lang` entry `devDry`: exit 0, 6 issues to measure, 0 not measured.
These outputs are only in the record of the session.

Confirmed: `.law` in `selection.json` is a boolean in all 24 test rows (so `selectionRow` is right). All 24 `out/s5-prepared/NAME/status.txt` have `exit 0`.
Corrected: `measuredLaw` now prints only issue, bin and outcomes (R7). The table and the record file still have the text of the law.

## Next steps, in order

0. `/bin/test -e out/s5-test` must give exit 1. If not: BLOCKED.
1. In `s5-useful.lang`, `withInputs` (line 76) uses `siteInputs` (line 77), which comes after it (`REFUSE_REC`, rule R3). Move the line of `siteInputs` above the line of `withInputs`. Then `mcp__langc__check` on `s5-useful.lang`, then on `s5-useful-test.lang`, and correct the errors.
2. Run `s5-useful-test.lang` entry `refusals` with one argument, a NEW directory (for example SCRATCH/useful-t1), `timeout_seconds` 600. 25 cases: 16 at a made-up site (R1, R2, R6, R8), 9 for tables (R7, R9). Each case is one child process. The last line is `tests: N pass, M fail`. In the case "the entry for the sum without the law tables" the expected text `TABLE-` is a guess.
3. Run entry `kept` (no build): the path of the test kind on the saved development output in `devSite` of `s5-run.lang`. It must give 13 for A2 and 11 for arm A. It was not verified that the directories of `devSite` still exist.
4. Make `expected-dev.json` for the positive control. See the next section.
5. Write the comparison, laws first (section "The positive control").
6. Start `devAll OUT` in the background (`timeout_seconds` 10800).
7. The four real entries `dry`, `control`, `laws`, `sum` must refuse now with R8. Save their text and exit codes.
8. `repair-mutate`: `selected` with lawSelected, `groupOf` with lawGroup, `groupsHold` with lawGroupsHold, `rateOf` with lawRates, `sourcesHeld` with lawSources, `startOf` with lawStartOf. Copy method: `flows/s5-check/tools/s7-mutate-copy.lang`.
9. `s5-run.lang` entry `check`: exit 0.

## The expected laws of the development issues: a conflict between two limits

The development measure (`withLaws` in `s4-ab-rate.lang`, line 272) reads its rows from `headers/s2-dev.json` AND `expected/s2-expected.json`. The task forbids the builders to open `s2-expected.json`. `expected/` has no other file for the six development issues.
What the code does now: `expectedOf` gives `SITE/expected/s2-expected.json` for the test kind, and `OUT/expected-dev.json` for the development kind. So a positive control does not open the forbidden file.
To make `OUT/expected-dev.json` without that file: write it by hand from the saved development tables `evidence/s2/arm-a3/useful/TABLE-control-NAME.tsv` and the first line of `evidence/s2/control/NAME.e1_f0.txt` (6 issues, one control law each, id `e1_f0`).
Form, from the filter `lawRows` in `s3-run.lang`: `[{"id": "ron-rs/ron#599", "expect": [{"e": "E1", "forms": [{"kind": "...", "call": "...", "value": "..."}]}]}, ...]`. The key of a form can be `call`, `left` or `first`, and `value`, `right` or `then`.
Report in the result that the control rows of the positive control were made this way. The model laws use only the cells of the row that come from `headers/s2-dev.json`.
The other way is that the coordinator permits the filtered read of `s2-expected.json`. A builder must not decide that.

## The design: which function gives each step

The code is parametric in a `Study` (kind, site, directory of the tables). `testStudyIn SITE` is the test. `devStudyIn OUT` is the positive control. The entries of `s5-useful.lang` have the fixed site W.

| Rule | In `s5-useful.lang` | From |
|---|---|---|
| R1 | `frozenHeld`, `headersAt` | `checked` (`s5-run.lang`), `headersHeld` (`s5-run-rules.lang`). `withHeaders` has a fixed path, so `headersAt` does the same with the site as parameter |
| R2 | `withIssues` | `selected` |
| R3 | `withClaims`, `bothKept`, `candidatesOf` | `scoredAnswer`, `sameA3`, `decodedA3`, `isExact`, `keptBy` of `s4-ab-score.lang`, as `lawsIn` and `saved` in `s5-run.lang` |
| R4 | `measuredLaw` | `evaluate`, `programFor`, `lineOf` of `s4-rate.lang` (it uses `onBoth` and `meaningOf`) |
| R5 | `sumFor`, `rateText` | `rateOf` with `tallyOf` |
| R6 | `withGroups`, `withOthers` | `groupOf`, `groupsHold` |
| R7 | `controlThen`, `controlOne`, `toldControl`, `mayMeasure` | `controlClaim`, `startOf` |
| R8 | `runHeld`, `sourceHeld` in `siteInputs` | `withScoreAct`, `sourcesHeld` |
| R9 | `absent`, `mayMeasure`, `saveTable` | `absent` (`s5-run.lang`) |
| R10 | `dryFor`, `toldDry` | the same `withInputs` |

`withInputs` = `frozenHeld`, then `siteInputs`. The tests of a made-up site use `siteInputs`, because the frozen lists are always those of W and their check is slow.
`controlThen` and `lawsThen` have the next step as a parameter. `controlFor` and `lawsFor` end after them.
Files for each issue: `TABLE-control-NAME.tsv`, `TABLE-NAME.tsv`, records `NAME.BIN.txt`. Then `RATE.txt` from the entry `sum`.
A line of `TABLE-NAME.tsv` has: kept by A (yes or no), kept by A2 (yes or no), then the 7 cells of `lineOf`. The meaning is cell 6.

## Points for the coordinator or a checker

1. OPEN, decide BEFORE the first run: a run that finished with a time-out or with no claims array. `withClaims` refuses then for all issues, as `lawsIn` of `s5-run.lang` does. R1 to R10 do not say what to do with it.
2. OPEN: the read of `s2-expected.json` for the positive control (section above).
3. `evaluate` writes the program in `crates/NAME/harness-REV/src/bin/BIN.rs` and builds in `harness-REV/target`. R4 requires `evaluate`, so R9 can apply only to tables and records. New prefixes: `u5k_` (control), `u5_` (laws).
4. `evaluate` changes each build failure into "not evaluable", also a missing offline crate. The R8 checks look only at the two sources and the two harness manifests.
5. A command has a limit of 220 s (`withLong` in `s3-fetch.lang`). A first build that is slower stops the entry with "timed out" and nothing is counted. The tables of the finished issues stay, so go on with `control NAME` for each issue that is left (`control` without a name refuses when one table exists).
6. A program that runs more than 10 s is "not evaluable" (`runProgram` in `s3-run.lang`).
7. The refusal of a changed frozen list has no test here, because a test would have to change W. `s5-run.lang` has the function.
8. The records `NAME.BIN.txt` of a run that was interrupted are written again. The tables are not.

## The positive control

`devAll OUT` in `s5-useful-test.lang`: for each issue the control table, then the model laws, then the sum. ron-rs-ron-599 and georust-wkt-169 are first. It refuses when `out/s5-test` exists or when less than 31 GiB are free (before each issue). `devControl OUT NAME` and `devLaws OUT NAME` do one issue. OUT must have `expected-dev.json`.
Must give 13 laws with 6 useful for A2 and 11 laws with 4 useful for the filter of arm A.
NOT WRITTEN: the comparison for each law (an entry `devSame OUT`). Compare `OUT/TABLE-NAME.tsv` with `evidence/s2/arm-a3/useful/TABLE-NAME.tsv`, line by line in the same order:
- new cells 2, 4, 5, 6, 7 (crate, parent, fix, meaning, checks) = saved cells 0, 2, 3, 4, 5
- new cell 3 `u5_N` against saved cell 1 `ab3_N`
- new cell 8 (label) and then ` (kept by A and A2)`, ` (kept by A)` or ` (kept by A2)` from new cells 0 and 1 = saved cell 6
The number of lines must be equal too: 1, 3, 1, 2, 2, 4 for ron, wkt, geo, image, decimal, quick-xml.
The 13 saved lines give 6 useful, 1 "true, does not detect" and 6 not evaluable for A2.
`s4-ab-rate.lang` did not use `evaluate`: it has a 4 GB limit program and the results "time limit" and "build stopped", and it does not build a law with 0 checks. The comparison shows if this matters.

## Traps that cost calls

- The budget hook stopped round 3 at 8 messages with 121220 tokens. Definitions of `s5-run.lang` are long lines: read only what an error needs.
- The tools `mcp__errgrep__*` do not exist for this type of agent. Only one Bash call in a turn is permitted, and only `errgrep`. Use SCRATCH/useful-probe.lang entry `defs` with arguments `NAME1|NAME2` and FILE (relative to W): it prints the full lines of these definitions, cut at approximately 4000 characters.
- `errgrep` on the complete directory W stopped with `RUN_OOM`. Give it files.
- A list literal directly after `=>` does not parse if its elements have interpolated calls. Give it to a typed identity function, as `command` or `sourcePaths`.
- An `Entry` must have the literal form `entryOf 1000000000 0 (...) onInt`.
- In a Text literal write `\{` for a brace, and `}` without a backslash.
- `argText args 0` gives an `Option Text`. `mcp__langc__check` reports only the first error. A definition can use only earlier ones.
- The checker prints `"laws":0` also when the laws pass. This count is no proof that they ran.

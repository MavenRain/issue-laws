# issue-laws S2, arm D, resume 2: the embedding, the requests, the 6 runs, then the score

> Review update. The work list below records the original handoff. The scorer now supports D and has passed isolated replays with saved A3 answers. No D model run, rating build or new embedding was performed during review. The original runner and manifest remain under `evidence/s2/arm-d/pre-review/`. Only the runner digest changed in the active manifest. See the [checkout and scoring checks](README.md#arm-d-inputs) before resuming. Do not repeat the embedding or an existing run.

Written 2026-12-24. W = /Users/oobi/Documents/issue-laws-work. L = /Users/oobi/Documents/errand-lang/build/langc.
Read first: this file, then in `S4-D-PROMPT.md` only "ANSWERED", "Set before any work", "Rules", STEP 3 and STEP 4. Do not ask the STEP 0 questions again.

## State
| part | files | state |
|---|---|---|
| Examples and rules | see `S4-D-RESUME1-PROMPT.md` | FROZEN / BUILT, do not change |
| Embedding step | `s4-d-near-rules.lang`, `s4-d-near.lang`, `s4-d-near-laws.lang`, `S4-D-NEAR-HANDOFF.md` | BUILT on 2026-12-24 by a builder. The main session read the 3 files and the records: they agree with the design. No independent review. GREEN 1669 of 1669, `dry` exit 0 with the known answer for 6 of 6 issues (`near-dry.txt`). Only `lawRoundTrip` was seen to refuse a wrong body, the other 8 laws were not. Not checked: the blank-text stop and the unit-vector stop in a run. The text of rust-decimal-829 is cut (1967 to 1623 characters), the other 5 are whole |
| Runner | `s4-d-run-rules.lang`, `s4-d-run.lang`, `s4-d-run-laws.lang`, `s4-d-run-test.lang`, `S4-D-RUN-HANDOFF.md` | BUILT on 2026-12-24 by a builder. The main session read `s4-d-run.lang` and the rules (not the laws, not the test file) and ran the check again: GREEN 1330 of 1330. RED: 11 laws refused. `trial` exit 0 with made-up scores (`run-trial-1798151919`): freeze, prepare, dry, compare for 6 issues; a wrong hash and a changed request each stop with no run directory. No independent review. Not checked: the stop above 7291 bytes with real files. Prompts of A3 have 0 backslashes in all 6 issues |
| Embedding run | `evidence/s2/arm-d/near` | DONE on 2026-12-24 at 15:53, load 9.21, exit 0. The one use is spent. Two earlier starts gave `NOT RUN` (load 119.96 at 15:11, 13.61 at 15:45). Only rust-decimal is cut (1967 to 1623 characters). The selection is in the table below |
| Frozen inputs, requests, comparison | `evidence/s2/arm-d/FROZEN.txt` (36 files), `requests`, `compare/table.md` | DONE on 2026-12-24 at 15:54: `freeze`, `prepare`, `dry`, `compare` exit 0. All 6 prompts are A3 plus the example block only, and the schemas are equal. Bytes: ron 4188, geo 4401, image 4502, rust-decimal 5465, quick-xml 4596, wkt 4279 (limit 7291). `shasum` gives the warning "1 line is improperly formatted" for FROZEN.txt: that is the line `examples = 3`, no fault |
| Model runs | `out/s4-d` | NOT STARTED at 15:55 on 2026-12-24: the load was 8.75 to 10.44, but another session had a check and then a test active. Look at `out/s4-d` first: an issue whose directory exists is used and is skipped by `runs` |

## Decisions of the main session, 2026-12-24 (before any score was seen)
- One program call with 18 texts: the 6 issues as `query`, then the 12 examples as `document`. Text: `nearText (sanitize raw)`.
- `near/ISSUE.txt` has the 12 scores in the order of ORDER.txt. The runner calculates the 3 names from it with `nearest`.
- Size rule: a prompt of at most 7291 bytes always fits (8192 tokens - 900, and a token has at least one byte). A larger one is a STOP, not a cut.
- The limit is 10.00 for all 6 issues. `planRun` and `loadLimitFor` of `s4-run-guards.lang` belong to arm B and are not used.

## The 3 selected examples (from `near/table.md`, recorded before a model run; do not change them)
| issue | nearest | second | third |
|---|---|---|---|
| ron-rs-ron-599 | bitset-mark-past-end | ring-slot-wrap | matrix-trace-lanes |
| paupino-rust-decimal-829 | bitset-mark-past-end | ring-slot-wrap | furlong-rods |
| tafia-quick-xml-1074 | bitset-mark-past-end | nibble-sum-empty | wrap-width-zero |
| georust-geo-1605 | matrix-trace-lanes | nibble-sum-empty | wrap-width-zero |
| image-rs-image-2693 | nibble-sum-empty | bitset-mark-past-end | pack-five-bit-colour |
| georust-wkt-169 | matrix-trace-lanes | ring-slot-wrap | bitset-mark-past-end |

Limit for the report: the selections have a large overlap. `bitset-mark-past-end` is in 5 of 6, and only 7 of the 12 examples are used. Thus D is not far from 3 fixed examples, and only the control can separate the two.

## Original work list
1. DONE: the two parts are built and staged. Read their hand-off files only if an entry gives an error.
2. `L run W/s4-d-near.lang embed` (one use, it waits for a load below 10.00). Then look at `near/table.md`: the 3 examples and which issues are cut. Do not change the set, the text rule or the number 3 after that.
3. `L run W/s4-d-run.lang freeze`, then `prepare`, `dry`, `compare`.
2 and 3 are DONE (2026-12-24). Continue: if the machine is quiet, do 4 first. If it is not, finish the third arm of the scorer (below), and look at the machine again after each part.
Rule for the score, fixed on 2026-12-24 before any D output existed: a run that ends at its time limit, or an answer that is cut, is a RESULT of the model. It counts as 0 claims, the report names it, and there is no second run. A missing file, another command, another prompt or another schema is a FAULT: stop, no score.
Scorer for D, two parts (design: `S4-D-SCORE-HANDOFF.md`):
- Check of the run directories: DONE, 12 of 12 tests pass (`S4-D-SCORE-B-HANDOFF.md`). After the 6 runs, and before any score: `L run W/s4-ab-d.lang check`.
- Third arm: HALF DONE, NOT CHECKED (builder A, 2026-12-24). Read `S4-D-SCORE-A-HANDOFF.md` first: the exact edits that are left are there.
  DANGER: do not run `decide` of `s4-ab-decide.lang`, for any arm or site, before the edits of `s4-ab-score.lang` are in. The new parent passes SITE and the old child ignores it, so a trial would write in the real `out/s4-a3` and `evidence/s2/arm-a3/score`. The only copy in git is the staged one of 2026-12-24 (not committed), and a run directory is used one time only. Before any scorer run, copy `out/s4-a3` and `evidence/s2/arm-a3` to your scratchpad directory. After the run, compare them, and look that `git diff --name-only` is empty for the four directories of A3 and B. Do not stage these directories again before that: a stage replaces the good copy.
  State of the files: builder A changed `s4-ab-arm.lang`, `s4-ab-rate.lang` and `s4-ab-decide.lang` and made `s4-ab-site-test.lang`. By its report it did not change `s4-ab-score.lang`. All five are staged as they are, because the USER rule for `o[x]` is to stage all changes: staged does not mean checked. The `s4-ab-rate.lang` from before arm D is in `evidence/s2/arm-d/scorer-before-d/`. The earlier `s4-ab-arm.lang` and `s4-ab-decide.lang` had no staged version. Their text can only be in the record of builder A, `/private/tmp/claude-501/-Users-oobi-Documents-claude7/d0d6a36c-0956-48a9-8585-049ae89cee9b/tasks/af12a67c69405aac4.output` (not looked at, very long: search it with a script, do not Read it), copies that nobody compared: `/private/tmp/claude-501/s/471320877356/scratchpad/score-d/red/s4-ab-arm.lang`.
  Left, in this order: the edits of `s4-ab-score.lang`; `L check --json` of the 5 files; the A3 regression (byte-equal); the trial of D; the stops (missing, cut and empty answers). Give one builder one or two of these steps, not all: three builders in a row came to their budget limit.
  The text `time limit` in `runEndOf` is a guess of builder A. The check program (`s4-ab-d-rules.lang`) uses `timed out`. Find the real text in the function `started`, which `s4-c-run.lang` imports, before you use one of them.
  JSON with no `claims` array: `s4-ab-d.lang check` calls it a FAULT, the new `decide` counts it as 0 claims. Decided on 2026-12-24, before any D output: it is a FAULT, stop, no score.
- Results of A3 and B: `out/s4-a3`, `out/s4-b`, `evidence/s2/arm-a3` and `evidence/s2/arm-b` are staged (USER, 2026-12-24: "Yes, stage those as well"). Not committed.
- The 6 runs do not need the scorer. Builder A read that `s4-c-run.lang` line 155 goes to the next issue only after exit 0 (not verified). If `runs` ends after a time limit, start `runs` again: an issue whose directory exists is skipped.
No builder may work during a model run. Look by hand, outside the sandbox: `ps` (pid, cpu, time and `comm` only) and `uptime`. When no build, check, test or other model program is active and the load is below 10.00, start 4 immediately, in the sandbox. There is a wait helper, `/private/tmp/claude-501/s/471320877356/scratchpad/quiet-watch.lang` (temporary directory), but it is FAULTY. On 2026-12-24 it ended with `STOP: time limit` (exit 1) and gave no verdict, quiet or not quiet. Its last look was at 17:18:56. The cause is not known: one command in a look, or the 60-minute limit for each 30-minute half. Do not use it before that is corrected.

4. `L run W/s4-d-run.lang runs` in the background, only when no build, check or other model program is active. Look at the processes first (`ps` needs a run outside the sandbox; print only pid, cpu, time and `comm`, never `command`).
5. First compare the command of each D run (`out/s4-d/ISSUE/command.txt`) with the command of the A3 run: only the paths may be different. Then STEP 3 of `S4-D-PROMPT.md`: score, marks, causes, useful rate. Compare D with A3 only. n = 1, 6 issues.
6. STEP 4 of `S4-D-PROMPT.md`. If D is better than A3, ask the USER for a go for the control (6 runs with the same fixed examples).
7. wkt of arm B: `S4-B-RESUME5-PROMPT.md`, when the machine is quiet. Not at the same time as another model program.

## Traps
- The main session is stopped by hooks at about 20 steps in one turn and at 165k tokens. The start of a session already uses about 60k. Do not read the pattern files: `S4-D-RUN-FACTS.md` has the definitions.
- Only one `errgrep` call in one turn. All other shell work goes in an errand script. `state` is a reserved word.
- Do not stop programs of other sessions.

No commit, no push. Stage at the end. Limits for each agent prompt: "(7 findings max, 56 agents max)".

## Open for the USER
- The points in "Tell the USER (open)" of `S4-B-RESUME5-PROMPT.md` are still open.

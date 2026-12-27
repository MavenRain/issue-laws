# issue-laws S5: the 24 runs are started, the score is next (claude7, 2026-12-27)

This file replaces the state and the "Next" list of HANDOFF-S5-FIX-SOURCES-CLAUDE7-1227.md. Its parts "Evidence" and "Known limits" stay in force. The parts "What is not proved" and "DECISION OF THE USER" of HANDOFF-S5-RUNS-READY-CLAUDE7-1227.md stay in force. The part "For the report and for the step after the runs" of HANDOFF-S5-USEFUL-CLAUDE7-1226.md and the "Do not" part of S5-RUNS-CLAUDE7-1226-HANDOFF.md stay in force too.
W = /Users/oobi/Documents/issue-laws-work

## State

- DECISION OF THE USER, 2026-12-27, before the first run: the load limit is 60.00 and not 10.00, and the session starts the runs in the background. The reason and the measurements are in evidence/s2/test/FREEZE.md, "The load limit".
- Started on 2026-12-27 a short time after 08:57: `mcp__langc__run` with program W/s5-run.lang, entry `runs`, background, time limit 43200 s. Job job-d89568e0-42 of the session claude7. The result comes as a message in that session only. It is possible that the job stops when that session closes (not tested).
- Changed before the start: `testLoadLimit` and `lawStart` in s5-run-rules.lang, one message and the load values of `trial` in s5-run.lang, RUNNER.sha256 (89 files, its hash is in FREEZE.md) and FREEZE.md. FROZEN.sha256, HEADERS.sha256, the prompts, the model, the command and the filters are the same.

- The first start ended with exit 3 at 09:01: 3 issues finished with exit 0 (minijinja-1040, rust-url-1155, petgraph-975), then the load was 66.32. No directory was made for the fourth issue.
- `s5-run-wait.lang` is separate from the frozen runner. The `wait` entry calls `s5-run.lang runs` at most 120 times. It retries only after exit 3, with a 120 s pause between attempts. The original version passed 3 stand-in cases and killed 4 of 4 mutations of `nextOf`.
- The original `wait` was started at about 09:03 in the background, time limit 43200 s, in the same session. `runs` prints its text only when it ends, so look at the run.txt files for the progress.
- The reviewed wrapper applies to future starts. On the last busy attempt it reports exit 3 immediately. A failed pause stops the wrapper with exit 1. The output distinguishes the last program exit from a sleep error. A running session keeps the version it started with.

## Evidence for the change

- Law first: `lawStart` with 59.99 and 60.00 was refused with the old limit (PATH_END), then accepted with 6000.
- `trial`: 16 of 16 cases. repair-mutate on a flat copy: 5999 and 6001 killed. For `startAct` it gives exit 2 ("no supported mutation"), which is not a pass. That function was not changed.
- `s5-run.lang check` exit 0 (82 + 89 files) after the new freeze.
- Preflight with the real model on ron-rs-ron-599 and paupino-rust-decimal-829: 57 s and 71 s, load to 56.20, both outputs byte-equal to the saved A3 output.
- The wrapper now passes 7 stand-in cases, including the order and count of attempts and pauses, recovery after a busy exit, and a failed pause. A separate simulation checked 120 attempts with 119 pauses. No test issue was run for this review.

## Next

1. Check whether the job is still running and, if it finished, which exit it returned. Check the first line of each `W/out/s5-test/NAME/run.txt`. A successful run says `exit 0`. A timeout says `timed out` and needs the review below. Do not print model.json.
   - At work: change no file of the runner, start no build, test or download. Never start a second `runs`: there is no lock.
   - After exit 0, go on with 2 only when all 24 records are present and each shows success or an already reviewed timeout. A restart skips nonempty records, so its final exit alone cannot clear an earlier failure. Report missing records and any other failure to the user before scoring.
   - Exit 3 means the load check could not confirm a reading below 60.00. Check the reported sample. If it is missing or unreadable, investigate why before restarting. For a measured load of 60.00 or more, start `wait` again in the background only after confirming that the previous job ended. Finished issues are skipped.
   - On exit 1, investigate the cause and report it to the user before taking any other step. A timeout counts as 0 laws under the agreed rule. The loop stops there and the next start skips that recorded issue. If the job has ended and a directory lacks a nonempty run.txt, leave it in place and ask the user about the interrupted run.
2. `s5-run.lang` entry `laws`, then step 5 of S2-PROMPT.md (precision and recall with blind labels, abstention on the 4 issues with no law, errors by kind).
3. "Useful" on 19 issues: the entries of s5-useful.lang in this order: `dry`, `control`, `laws`, `sum`. Look at the control table before `laws`.
4. The report. It must name: the changed load limit, the run times that are not comparable with A3 and B, each run that ended with a time-out, and the limits in FREEZE.md. The USER checks a sample of the labels: this is the only independent label.
5. After the start of the runs, no rule and no test of "useful" may change.

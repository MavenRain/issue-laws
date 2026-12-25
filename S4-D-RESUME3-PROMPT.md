# issue-laws S2, arm D, resume 3: the 6 runs, then the score

Written 2026-12-24, late evening. W = /Users/oobi/Documents/issue-laws-work. L = /Users/oobi/Documents/errand-lang/build/langc.
Read first: this file, then `S4-D-RESUME2-PROMPT.md` (only "Rule for the score", "The 3 selected examples" and "Traps"), `S4-D-PROMPT.md` (only "ANSWERED", "Rules", STEP 3, STEP 4), and "D scoring in the full workspace" in `README.md`. Do not ask the STEP 0 questions again.

## State
- The tree was clean at 22:43, at commit 488662c. This file is new and is NOT staged (the disk hook stopped the script calls).
- Model runs: NOT STARTED. `out/s4-d` did not exist at 22:43, thus no issue is used.
- Inputs: `L run W/s4-d-run.lang verifyInputs` gave exit 0 at about 22:45 (36 frozen files, the saved requests).
- Scorer: by the review note in `S4-D-RESUME2-PROMPT.md` and by `README.md` it supports D. The text "HALF DONE" and the DANGER text in `S4-D-RESUME2-PROMPT.md` are older. This session did not run the scorer.

## Two blocks
1. Load 27 to 29 at 22:43 (limit 10.00), and programs of other sessions were active (`s14-langc-loop`, `langc`, `tcc`).
2. The disk hook: 30.0 GiB free, the floor is 30 GiB. It denies each `langc run`. USER rule 6 of arm D: no `[skip-disk]` marker, stop and tell the USER. Only the USER decides how the disk gets free space.

## Work list
1. After the disk has space: check the wait helper, `/private/tmp/claude-501/s/812257187914/scratchpad/watch.lang` (temporary directory, with `watch-rules.lang`). It replaces the faulty `quiet-watch.lang`.
   - The rules pass their 2 laws. Only `lawBusy` was seen to refuse a stub.
   - `watch.lang` had a type error in `wait`. The repair is in the file, but NOT CHECKED. The helper did not complete a look at this time.
   - Start: `L run .../watch.lang wait`, in the background, outside the sandbox (`ps` does not start in the sandbox). It reads `uptime` and `ps -axo pcpu=,comm=` only. Two quiet looks in a row, 20 s apart, at most 500 looks. Quiet = load below 10.00 and no program with 10.0 percent CPU or more, except desktop programs.
   - Exit 0 = quiet, 3 = the looks are used, 1 = a command failed, 126 = the file does not pass the check.
   - After it works one time, copy both files to W and stage them. The wkt run of arm B needs it too.
2. Immediately after exit 0: `L run W/s4-d-run.lang runs`, in the background, IN the sandbox. No builder, build or check at the same time. `runs` looks at the load itself (20 looks), but not at the processes. For comparison: two A3 runs took 19 s and 35 s. If it ends early, start it again: an issue whose directory exists is skipped.
3. `L run W/s4-ab-d.lang check`. Then compare `out/s4-d/ISSUE/command.txt` with the A3 command: only paths may be different.
4. `L run W/s4-ab-decide.lang decide d`, then `verifyD`, then `score d`. After that, look that git shows no change in `out/s4-a3`, `out/s4-b`, `evidence/s2/arm-a3` and `evidence/s2/arm-b`.
5. Marks in the format of `evidence/s2/arm-a3/MARKS.md` (K1 and K2 in the same way), then causes, then the useful rate: `L run W/s4-ab-rate.lang dry d`, `one d NAME`, `rate d`. Compare D with A3 only. n = 1, 6 issues.
6. STEP 4 of `S4-D-PROMPT.md`. If D is better than A3, ask the USER for a go for the control. wkt of arm B: `S4-B-RESUME5-PROMPT.md`.

No commit, no push. Stage at the end. Limits for each agent prompt: "(7 findings max, 56 agents max)".

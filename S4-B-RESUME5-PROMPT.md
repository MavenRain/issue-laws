# issue-laws S2, arm B, resume 5: only the wkt run is left

Written 2026-12-24. W = /Users/oobi/Documents/issue-laws-work. L = /Users/oobi/Documents/errand-lang/build/langc. This file replaces `S4-B-RESUME4-PROMPT.md`. The rules of `S4-B-RESUME1-PROMPT.md` stay in force.
Read only this file, then `S4-D-PROMPT.md` when wkt is done or the USER skips it.

## Done
- The useful rate of A3 is measured: 4 of 11 (filter of arm A), 6 of 13 (filter A2). With K1 as extra: 3 of 11, 5 of 13. Tables: `evidence/s2/arm-a3/MARKS.md`.
- Arm B, 5 issues: 2 of 8 and 4 of 10, copied from A3 (same laws).
- The 4 GB limit works with cargocho and with a real rustc: `evidence/s2/ab-rate/wrapper-real-rustc.txt`. The output of cargocho when the limit stops rustc during a build is still not seen.
- A build took 1 to 7 s for ron, cargo built no dependency again, and the free disk space did not change (39 GiB).

## Work
1. wkt for arm B, only when no build and no check is active and the load is below 10.00 (USER, this issue only). On 2026-12-24 at 08:02 the load was 65, so it was not tried again.
   - If `W/out/s4-b/georust-wkt-169` exists, the run is used: never start it again.
   - `L run W/s4-b-run.lang runs`, then the steps "To add wkt later" at the end of `evidence/s2/arm-b/MARKS.md`.
   - Then `L run W/s4-ab-rate.lang rate b`. If the laws are not the same text as in A3, this step builds: at most 2 builds for each law and 2 for the control. Look at `dry b` first.
   - The stage script `s4-ab-stage.lang` stops if the wkt directory exists. Change that guard first, and add the new files.
2. Then `S4-D-PROMPT.md` (arm D). It starts with USER decisions. It does not need the wkt run, so the USER can select arm D first.

No commit, no push.

## Tell the USER (open)
- Arm C: its builds possibly ran without the 4 GB limit. Its build path shows only `-j 2` and `--offline`.
- Arm C: 9 laws reached the 10 s program limit and count as "not evaluable". All 9 have another recorded cause (`arm-c/CAUSES.md`).
- An earlier session printed one line of a test issue (servo-rust-url-1155, line 30).
- The arm E builder replaced the `HANDOFF.md` of S1. The older text is in `HANDOFF-S1-RECOVERED.md`; the USER decides if it goes back.
- Before the 20 test issues: check their texts for backslashes (`--no-escape`) with a program that prints only counts.
- Many files of arms A, A3, B, C and E are not tracked and not staged (for example `evidence/s2/arm-c/`, `evidence/s2/arm-a3/COVERAGE.md`). The marks refer to some of them.

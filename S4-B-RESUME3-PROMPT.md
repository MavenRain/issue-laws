# issue-laws S2, arm B, resume 3: the useful rate, and the run of wkt that is left

Written 2026-12-24. W = /Users/oobi/Documents/issue-laws-work. This file replaces `S4-B-RESUME2-PROMPT.md`. The rules of `S4-B-RESUME1-PROMPT.md` stay in force.
Read: this file, then the top section "Builders 5 and 6" of `HANDOFF-S4-AB-RATE.md`. Do not read the older sources.

## Done
- Both faults in `s4-ab-rate.lang` are repaired, law first (10 new or changed laws refused first, then accepted). A stopped build has its own result, "build stopped". A law with no check gets "not evaluable" with no build.
- Gate: exit 0, RED 36 of 36, both compilers green, `dry a3` 32 builds, `dry b` 0 builds. `buildCommand` uses `-j 1`.
- The bin prefixes are only in `s4-ab-rate.lang` and its gate.
- Limit test, no build (`evidence/s2/ab-rate/limit.txt`): `taskpolicy -m 64 dd` is killed (signal 9), but `taskpolicy -m 64 /usr/bin/time -p dd` exits 0 and `dd` finishes. So the limit does not reach a child, and `taskpolicy -m 4096 cargocho ...` does not limit rustc.
  `memoryLimit` is `none`: `one` and `rate` stop before the first build. No build was started.

## STEP 0: USER decisions
1. **4 GB limit for the builds.** Look for the answer of the USER first. The choices:
   - A (recommended): a rustc wrapper. A small errand-lang program, compiled with `langc build`, starts `taskpolicy -m 4096 rustc ARGS`. It becomes `RUSTC_WRAPPER`. With `-j 1` there is one limited rustc at a time.
     Not covered: the linker and build scripts, because they are children too. Not tested.
   - B: `-j 1` with no memory limit, for these 32 builds only. This is an exception to the rule of the USER, so it needs a clear yes.
2. **wkt.** Try 5 (limit 10.00, 06:45 to 07:04) started no model: the load was 21 to 330. `out/s4-b/georust-wkt-169` did not exist after it, so the run is not used. If the directory exists now, never start it again.
3. Disk: 39 GiB was free at 06:47. No deletion is necessary if it stays above 30. `diskOk` stops the builds below 25.

## Work
1. If A: law first, then the wrapper. `inCargo` in `s3-run.lang` sets `RUSTC_WRAPPER=` (empty) and other arms use it, so do not change it there: set the value in `buildCommand`.
   Test with no build: the wrapper with limit 64 and `dd` in the place of rustc must be stopped, and with limit 400 it must pass. The wrapper must keep the exit code, stdout and stderr of rustc, and must not cut them at an output cap with no error.
   Check if a new wrapper value makes cargo build the dependencies again (time and disk). Then set `memoryLimit` so that `one` can start, extend the gate, and run it.
2. Check that no model run is active. Then `s4-ab-rate.lang rate a3`, then `rate b` (0 builds). Background, one at a time, never with `"[skip-disk]"`.
   Look at the first control build before you believe the other rows: `rate`, `one`, `sums` and the text of cargocho after a killed rustc were never tested with a real build.
3. wkt when the load permits (below 10.00, this issue only): `s4-b-run.lang runs`, then the steps at the end of `evidence/s2/arm-b/MARKS.md`. No build and no check during the run.
4. Compare with arm A (0 of 8), A2 (2 of 11) and arm C (0 of 11 and 3 of 14), each filter with the same filter. "time limit" and "build stopped" are not "not useful". With 8 issues, a difference is a reason for a test, not a result.
5. Update the MARKS.md files ("useful rate is not measured yet"), `S2-PROMPT.md`, the topic file and its `MEMORY.md` line. Stage (pattern: `s4-ab-stage.lang`). No commit, no push. Then `S4-D-PROMPT.md`.

A builder is stopped by a hook after about 8 Bash calls or 120k context. Give each builder one small task and tell it to put its commands in one script.

## Tell the USER (open)
- The list with the same title in `S4-B-RESUME2-PROMPT.md` is still open (6 points).
- The arm E files (`evidence/s2/arm-e/`, `evidence/s2/red/e-*.lang`, `s4-e-*.lang`) and `S2-PROMPT.md` are in part not staged. This session did not change them, and their git state changed during this session, so possibly another session works on them. Look at `git status` first, and do not stage or edit them before you know who owns them.

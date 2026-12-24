# issue-laws S2, arm B, resume 4: the first real builds of the useful rate

Written 2026-12-24. W = /Users/oobi/Documents/issue-laws-work. L = /Users/oobi/Documents/errand-lang/build/langc. This file replaces `S4-B-RESUME3-PROMPT.md`. The rules of `S4-B-RESUME1-PROMPT.md` stay in force.
Read: this file, then only the top section "Builders 7 to 10" of `HANDOFF-S4-AB-RATE.md`. Do not read the older sources.

## Done (no build was started)
- USER decision 2026-12-24: a rustc wrapper with 4096 MiB for each rustc, and `-j 1`. The linker and the build scripts are not limited; the USER was told. The USER did not select builds with no memory limit.
- The wrapper is `s4-rustc-limit.lang`, the binary is `out/s4-rustc-limit/rustc-limit-4096`. The test record is `evidence/s2/ab-rate/wrapper-test.txt`.
- The limit is lost when a program replaces itself (exec), and `~/.cargo/bin/rustc` is a link to rustup. So each build also sets `RUSTC` to the real rustc of its checkout. All 12 harness directories give the nightly toolchain.
- A build that reaches its time limit saves its result and stops the run, because its rustc is possibly still active. "build stopped" (a killed rustc) does not stop the run. A second start uses a saved result if the program text is the same.
- Gate, as the builder reported it: exit 0, RED 52 of 52, both compilers green, `dry a3` at most 32 builds, `dry b` 0 builds.

## STEP 0
1. `df -g` in an errand script: above 30 GiB free is necessary for the disk hook; `diskOk` stops the builds below 25. Delete nothing without an answer of the USER. Never use `"[skip-disk]"` for a build.
2. No model run is active, and no wkt run is waiting.
3. If the binary is not there (it is not in git), make it with the entry `make` of `s4-rustc-limit-build.lang`. If its SHA-256 is different from `evidence/s2/ab-rate/wrapper.txt`, stop and find the cause. Do not only replace the hash.

## Work
1. **First real test, 4 builds, background:** `L run W/s4-ab-rate.lang one a3 ron-rs-ron-599`. No entry builds only a control. Before you continue, look at:
   - the control on both revisions gives the result that the script wants;
   - cargocho passes `RUSTC_WRAPPER` and `RUSTC` on to cargo. A build that passes does not show this. The source of the installed cargocho (`~/.local/lib/cargocho-kanon`) was searched only weakly. Get positive evidence that rustc started below the wrapper. One way is a build with the 64 binary that must be stopped. It is one more build, so tell the USER;
   - how much time and disk the first build used, and if cargo built the dependencies again.
   If the limit does not reach rustc, stop. Do not continue with no limit.
2. `L run W/s4-ab-rate.lang rate a3`, background. If it stops after a time limit: check that no rustc is active (the sandbox hides other processes, so ask the USER or use the permission path), then start it again.
3. `L run W/s4-ab-rate.lang rate b` (0 builds; it copies the results of A3).
4. Compare with arm A (0 of 8), A2 (2 of 11) and arm C (0 of 11 and 3 of 14), each filter with the same filter. "time limit" and "build stopped" are not "not useful". With 8 issues, a difference is a reason for a test, not a result.
5. wkt for arm B, only when no build and no check is active and the load is below 10.00 (USER, this issue only): `s4-b-run.lang runs`, then the steps at the end of `evidence/s2/arm-b/MARKS.md`. If `out/s4-b/georust-wkt-169` exists, the run is used: never start it again. Five tries started no model, the last one at a load of 21 to 330.
6. Update the MARKS.md files ("useful rate is not measured yet"), `S2-PROMPT.md` (see the last point below), the topic file and its `MEMORY.md` line. Stage with `L run W/s4-ab-stage.lang stage`; add new files to `stepFiles` first. No commit, no push. Then `S4-D-PROMPT.md` (arm D, starts with USER decisions).

A hook stops a builder after about 7 Bash calls or 115k context. Give each builder one small task, and make its first run come before its sixth read.

## Tell the USER (open)
- Arm C: its builds possibly ran without the 4 GB limit. Its build path shows only `-j 2` and `--offline`.
- Arm C: 9 laws reached the 10 s program limit and count as "not evaluable". All 9 have another recorded cause (`arm-c/CAUSES.md`).
- An earlier session printed one line of a test issue (servo-rust-url-1155, line 30).
- The arm E builder replaced the `HANDOFF.md` of S1. The older text is in `HANDOFF-S1-RECOVERED.md`; the USER decides if it goes back.
- Before the 20 test issues: check their texts for backslashes (`--no-escape`) with a program that prints only counts.
- The arm E files and `S2-PROMPT.md` had changes that this session did not make, possibly from another session. Look at `git status`, and do not stage or edit them before you know who owns them.

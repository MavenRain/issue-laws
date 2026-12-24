# issue-laws S2, arm B, resume 2: the useful rate, and the run of wkt that is left

Written 2026-12-24. W = /Users/oobi/Documents/issue-laws-work. This file replaces the NEXT list of `S4-B-RESUME1-PROMPT.md` (its rules stay in force).
Read: this file, then `HANDOFF-S4-AB-RATE.md`. Do not read the older sources: that used the budget of three builders.

## Done
- A3: 6 runs, scores, marks, causes (`evidence/s2/arm-a3/MARKS.md`). Arm B: 5 of 6 runs, byte-equal to A3 (`evidence/s2/arm-b/MARKS.md`).
- `s4-ab-rate.lang`: the gate passes (`s4-ab-rate-gate.lang all`: RED 8 of 8, GREEN with two compilers, `dry a3` and `dry b` exit 0). No build was started.
- `S4-D-PROMPT.md` (arm D) and "S2 progress" in `S2-PROMPT.md`.

## STEP 0: USER decisions
1. **Disk.** 29.6 GiB was free on 2026-12-24, and the floor of the hook is 30. The builds need more. The USER selects what goes. Delete nothing without that answer.
   The `"[skip-disk]"` approval was for the scripts of A3 and arm B when the hook holds a command. Do not use it for Rust builds.
2. **4 GB limit.** `cargocho` has no memory option. Candidate: `/usr/sbin/taskpolicy -m 4096` before the build command. It is not tested, and if it works for each
   child, it limits one process and not the sum of two rustc at `-j 2`. Is a limit for each process sufficient, or must the builds use `-j 1`?
3. **wkt.** ANSWERED 2026-12-24: the USER set the limit to 10.00 for georust-wkt-169 only (`loadLimitB` in `s4-b-run.lang` is 1000). Four tries with 8.00 failed (load 8.34 to 151).
   Try 5 STARTED with the new limit. If `out/s4-b/georust-wkt-169` exists, the run is used: never start it again. State the limit of 10.00 for this issue in the marks.

## Work
1. **wkt, if the load permits**: `s4-b-run.lang runs` (it refuses the 5 used directories). Then `s4-ab-decide.lang decide b georust-wkt-169`, `score`, `controls`, and the marks
   (steps at the end of `evidence/s2/arm-b/MARKS.md`). No build and no check during the run.
2. **Two faults in `s4-ab-rate.lang`, before any build.** They come from reading the code, not from a test.
   - If the memory limit stops a rustc child, cargo probably ends with a normal exit that is not zero. `timedBuild` then says "not evaluable", as for a law that
     does not compile. A stopped build needs its own result. Law first.
   - quick-xml lines 1, 18 and 30 have no check (`finish(&[])`). Read `finish`. If an empty list gives "held", these laws count as "true, does not detect" with no check.
     They must be "not evaluable, no check" and need no build (6 of the 38 builds).
3. **Test of the limit, no build**, with `/bin/dd if=/dev/zero of=/dev/null bs=200m count=1` in an errand-lang script: no limit (must pass), `taskpolicy -m 400` (must pass),
   `taskpolicy -m 64` (must be stopped), `taskpolicy -m 64 /usr/bin/time -p /bin/dd ...` (must be stopped; only this one shows that a child is limited).
4. Check that the bin prefixes `kab3_`, `ab3_`, `kabb_`, `abb_` are in no `.lang` file of an earlier arm (`errgrep`, the hook held it before).
5. Set `memoryLimit`, run the gate again, then `s4-ab-rate.lang rate a3`, then `rate b` (0 builds: it copies the result of A3). Background, one at a time.
6. Compare with arm A (0 of 8), A2 (2 of 11) and arm C (0 of 11 and 3 of 14), each filter with the same filter. A result "time limit" is not "not useful".
   With 8 issues, a difference is a reason for a test, not a result.
7. Update the MARKS.md files ("useful rate is not measured yet"), `S2-PROMPT.md`, the topic file and its `MEMORY.md` line. Stage. No commit, no push.
Then `S4-D-PROMPT.md`.

## Tell the USER (open)
- The builder saw no 4 GB limit in the build path of `s4-c-rate.lang`, only `-j 2` and `--offline`. The builds of arm C possibly ran without it. Not checked further.
- `s4-c-rate.lang` gives "not evaluable" when a program reaches its 10 s limit. The 9 such laws of arm C all have an other recorded cause (`arm-c/CAUSES.md`).
- An earlier session printed one line of a test issue (servo-rust-url-1155, line 30).
- The arm E builder replaced the `HANDOFF.md` of S1. The older text is in `HANDOFF-S1-RECOVERED.md`. The USER decides if it goes back.
- Before the 20 test issues: check the texts for backslashes (`--no-escape`), with a program that prints only counts.
- `evidence/s2/arm-a3/useful/dry/*.kab3_*.rs.txt` are control programs made from the expected laws of the development issues. Do not print them.

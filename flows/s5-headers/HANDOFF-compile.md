# HANDOFF-compile: s5-compile

## FOURTH WORKFLOW, round 8 of 8: NOT DONE, the disk hook stopped part 4. No file of the script was changed. Read this section and the section of round 7.

### State
- The disk hook refused `mcp__langc__check` on all three files: 29.0 GiB free, the floor is 30 GiB. So in this round: check not run, `main` not run, no PASS or FAIL count.
- The three files were not edited in this round. The last green run is the one of round 7: exit 0 for the three checks, and `main` with 111 pass lines, 0 FAIL, EXIT 0 (SCRATCH/s5d1-root2.out.txt, read again in this round).
- The hook text offers the marker `[skip-disk]` for `mcp__langc__run`. It was not used, because the task says not to work around the hook.

### Checker 1: no proven fault. Its open question, answered by reading only
- Question: does `timeout` miss a rustc that our wrapper starts with procRun? The checker saw a slow build script only, in lines 14 to 53 of the test file.
- The test file has a slow rustc too: the macro `wait` (line 75) keeps the compiler itself for 15 s and writes early.txt at its start and late.txt at its end. Lines 130 to 134 build it with the limit of 12 s and look 25 s later.
- The saved output of round 7 has these lines: `pass a rustc over the time limit`, `pass the slow macro had started`, `pass no rustc of the stopped build is left`. So a rustc was at work at the limit, and it did not write its last file. That speaks against the fault.
- OPEN: no control shows that this test goes red when a rustc does go on. SCRATCH/s5e8-slow.lang is written for that, NOT CHECKED and NOT RUN. Arm 1 is the build command of the script. Arm 2 uses `timeout --foreground`, which stops only its first process.
- The runtime source of procRun was not read, so it is not known if it makes a process group.
- "Not seen at run time" of the checker: the output of round 7 has `pass a constant below the memory limit` (200 MiB, COMPILES), `pass a constant over the memory limit` (2.3 GiB, MEMORY), and the six sccache lines from `pass the bad sccache` to `pass cargocho with our wrapper does not start sccache`. No pass line names a missing wrapper file: that case has no test that I found.

### Checker 2: nothing ran (DISK)
- The comparison of `show` with the adapter for the 6 issues is still not done. The notes in the section of round 7 are still open.

### Next steps (main session, there is no round 9)
1. Get free disk well above 30 GiB. How much `main` needs at its highest point is not measured.
2. The run of checker 1, job-d89568e0-11 (ROOT SCRATCH/s5v-safe-root1), was still running at the end of this round. When it ends, read its result, then delete the `target` directories below its ROOT.
3. `mcp__langc__check` on the three files, and on SCRATCH/s5e8-slow.lang.
4. Run SCRATCH/s5e8-slow.lang with ROOT SCRATCH/s5d1-root2, and not at the same time as `main`. Wanted: `ls` of arm 1 has early.txt and no late.txt, `ls` of arm 2 has both.
   - No late.txt in arm 2: the test of lines 130 to 134 cannot see a rustc that goes on. Repair the test first.
   - late.txt in arm 1: the fault is real. Then write a red test before the repair.
   - Not looked at: if that root still has harness-compile of own-crate-17 with its Cargo.toml and src/bin/compile.rs. If not, use the ROOT of step 5 after its end.
   - Its last command searches errand-lang/src for setpgid. That path is a guess.
5. Run `main` with SCRATCH/s5c8-save.lang and a new ROOT, SCRATCH/s5e8-root1, in the background. DONE needs exit 0 and 0 FAIL there.
6. The comparison of checker 2, with `show DIR` for 6 issues against s3-adapter.lang.

### What the main session must tell the USER
- The free disk was 29.0 GiB, below the 30 GiB of the hook. Do not start `all` before there is more space.
- The script was not verified again after round 7: two checkers and this round could not finish. There is no proven open fault, but also no PASS of a checker.
- The points of the sections of rounds 7, 6 and 4 are still true.

## FOURTH WORKFLOW, round 7 of 8 (history: PART 4, the two faults of the first checker are repaired; last green run)

### Fault 1: `all` could mix two header files. REAL, repaired
- Proof on the old text (SCRATCH/s5d1-red.lang, ROOT s5c9-root1): after one line end was added to headers/s2-test.json, `issueAt` built own-crate-1 with the changed file: exit 0, COMPILES. No text said that the file was another one.
- Rules file: `RunDigest`, `FileFault`, `fileFault`, lawFileFault. s5-compile.lang: `digestCommand`, `ifSameFile`, `withSameFile`, `childCommand`, lawChildCommand. `issueAt` is now `issueAt BASE FLOOR DIR DIGEST`: `all` gives the digest line of its header file to each child, and a child with another digest gives REFUSED and exit 1 before a build. Then `all` stops with the STOP text, and RUNNING stays.
- Each start also reads the digest again after it read the header file, and refuses a difference. No test makes a change between these two reads; only lawFileFault covers the decision.
- Red, then green: lawFileFault gave PATH_END with a `fileFault` that never refuses.

### Fault 2: the pgrep pattern did not find the child. REAL, repaired
- lawChildCommand gave PATH_END with the old words `harness-compile|rustc-limit-2048`: the command line of the child has none of them. The word `s5-compile.lang` is new in `runWords`. The REFUSED text and the law use the same list.
- NOT SEEN: pgrep itself. In the sandbox it gives exit 3, "sysmond service not found". So only the law on the command line covers this, not a run of pgrep.

### Notes of the second checker (it reported no fault)
- Cargo.toml: `manifestOf` (s5-cargo-fetch-rules.lang:85) calls `manifestText`, imported from s3-run.lang:33. It is the same function as in the adapter, so edition, profile and the form of the dependencies are the same. The cells for the dependency and the patch were not compared.
- Cargo.lock: s3-run.lang:36 (`oneHarness`) was not read in full. If it makes a lock again after `all`, the measurement can use other versions. Compare the SHA-256 of harness-parent/Cargo.lock and harness-compile/Cargo.lock before the measurement.
- Not done: the comparison of `show` with the adapter for the 6 issues, and the question what builds the measured program (s5-run.lang:121-128).

### Runs of this round
- `mcp__langc__check`: exit 0 for all three files on the present text.
- Entry `children` (new, section 6f of the test file), ROOT SCRATCH/s5d1-root1: exit 0, 10 pass, 0 FAIL. It has the tests that round 6 did not have: `issueAt` without RUNNING, `issueAt` with another digest, a header file that changes during `allAt`, and RUNNING that stays after a child without a result. `main` has these cases too.
- `main`, ROOT SCRATCH/s5d1-root2, on the present text (no edit of the three files after the checks): exit 0, 111 pass lines, 0 FAIL. That is the 102 of round 6 and the 9 cases of 6f. No old test and no wanted value was changed. The full text is in SCRATCH/s5d1-root2.out.txt.
- The `target` directories of both roots are deleted. Free disk after that: 31520844 KiB, which is only a little above the 30 GiB of the disk hook. The two roots use 3 MiB together, so something else uses the space.

### Not tested, next edits
1. A made-up header with 8 functions and 3 inputs for each with `oneAt`. If it gives RUN_OOM, a child for each issue is not enough. The memory of a real issue is not measured.
2. A comparison of the two Cargo.lock files, as above (outside this script).

### What the main session must tell the USER
- The free disk is about 30.06 GiB. A build of `all` can bring it below the 30 GiB of the hook. Make space before `all` starts.
- Do not change W/headers/s2-test.json while `all` runs. If it changes, `all` stops with REFUSED and STOP, and RUNNING stays. The STOP text says what to delete before the next start.
- After a stopped run, use the pgrep line of the REFUSED text in a normal terminal. It was not possible to run it in the sandbox.
- The points of the sections of rounds 6 and 4 are still true.

### Tools
- SCRATCH/s5c8-save.lang ROOT runs `main` and saves the output. SCRATCH/s5c8-see.lang ROOT waits and prints the FAIL lines. SCRATCH/s5d1-clean.lang deletes the `target` directories of the two roots of this round.

## FOURTH WORKFLOW, round 6 of 8 (history: part 3 done, 102 pass, 0 FAIL on the text before round 7)

### What changed in this round: one child process for each issue
- The limit: SPEC.md of errand-lang, line 642, says "arena raised to 2 GiB 2026-12-23". It is a fixed limit of one langc process. No setting for it was found (SPEC.md and SKILL.md were searched, the C source was not).
- Rules file: `ChildEnd`, `resultKinds`, `childLine`, `lastLine`, `childResult`. The child prints `END OF THE ISSUE: <label>` as its last line. Only exit 0 with this last line is a result. The exit code alone cannot carry the nine results, because a Step ends only with done or not done.
- s5-compile.lang: `Builder`, `inChild`, `childOf`, `childLimits`, `issueStep` and the entry `issueAt BASE FLOOR DIR`. `allStep` uses `inChild`, `oneStep` uses `buildOne` as before. A child without a result (125, a signal, exit 1 after a build that can still go on) stops the run with a STOP text, and RUNNING stays. `issueAt` refuses if RUNNING is not there.
- Red, then green: lawChildResult gave PATH_END with an empty `childResult`. lawChildStop gave PATH_END without the test of the exit code. Then `mcp__langc__check` gave exit 0 for all three files.

### Run of `main`: 0 FAIL
- ROOT SCRATCH/s5c9-root1, on the present text of the three files (no edit of them after the checks or after the run): exit 0, 102 pass lines, 0 FAIL. The full text is in SCRATCH/s5c9-root1.out.txt. No test and no wanted value was changed in this round.
- The entries `repairs` and `pairs` were not started alone in this round.
- `look` on W: exit 0. `show` on W: exit 0 for each of the 19 real headers, 16 to 1181 lines (the longest is statrs-dev-statrs-463). So one program of each header fits in one langc process. The builds of these headers were not started.
- The `target` directories of s5c9-root1 are deleted. Free disk after that: 34236328 KiB.
- Part 4: the checkers gave no faults to this round (both null).

### Not tested, next edits
1. Add a test: `issueAt` without RUNNING gives exit 1 and starts no build. It was not run.
2. Add a test: a child that ends without a result stops the run and RUNNING stays. Only the law lawChildStop covers the decision. The run of the parent in this case was not seen.
3. Add a test: `oneAt` of a made-up header with 8 functions and 3 inputs for each. If it gives RUN_OOM, a child for each issue is not enough. The memory of one issue is NOT measured: /usr/bin/time -l does not work in the sandbox (sysctl is refused).

### What the main session must tell the USER
- `main` gives 0 FAIL now. The memory that one real issue needs in its child is not measured. If it is more than 2 GiB, `all` stops at that issue with a STOP text and exit 125 of the child, and it does not give a false result.
- If a child stops without a result, RUNNING and one `target` stay, and the next start is refused until they are deleted. The STOP text says what to look for.
- The points of the section of round 4 are still true.

### Tools
- SCRATCH/s5c8-save.lang ROOT runs `main` and saves the full output in ROOT.out.txt. SCRATCH/s5c8-see.lang ROOT waits for that file and prints the FAIL lines.

## FOURTH WORKFLOW, round 5 of 8 (history: the cause was found, no repair)

### State
- `main`, ROOT SCRATCH/s5c8-root5 and s5c8-root6, on the text of round 4: exit 1 both times. In both, `allAt` ended with exit 125 at own-crate-15. RUNNING stayed, so each start after it was refused until the test deletes RUNNING. Thus one cause gives almost all FAIL lines.
- DISPROVED: the budget of the entries is not the cause. With 1000000000 for the nine entries of s5-compile.lang, `main` (ROOT SCRATCH/s5c8-root7) gave the same exit 125 at the same place. The old value 128000000 is back.
- own-crate-15 alone with `oneAt` and the budget 128000000: the right HEADER FAULT line. So only the long run of `allAt` fails.
- CAUSE, seen on stderr of `allAt` (ROOT s5c8-root7, budget 1000000000, 39 s): `langc: RUN_OOM: allAt: the arena limit is reached`. One langc process does all issues, and its memory grows from issue to issue. It ended after own-crate-14. The size of the limit and the use for each issue were NOT measured.
- The text of the three files is the text of round 4 again. `mcp__langc__check`: exit 0 for all three. No repair of this cause is written.
- Counts of `main` on s5c8-root7: exit 1, 60 pass, 42 FAIL. The first is `all: exit 1` (exit 125). The other 41 are missing lines or logs of 15 to 19, and starts that RUNNING refused with what depends on them. The full text is in SCRATCH/s5c8-root7.out.txt.
- After the test deleted RUNNING, all tests passed: the last test of 6d, `strayCases`, `pairCases` and the refusals after a measurement.
- Wanted values of round 4 that a run confirmed now: 6 for crate 11, 11 for crate 12, 4 in `show`, 5 in the log of 3, and all counts in the log of 14. NOT confirmed: the log of 16.
- Not known: the results of 15 to 19 in `allAt`, and the time, memory, sccache and 6d tests on this text.
- The `target` directories of roots 5 to 7 are deleted.

### Next edits (part 3)
1. Find the limit: search `arena limit is reached` in the source of errand-lang (a search of the whole repo timed out after 60 s, so give a subdirectory). Is there a permitted way to set it? Do not go above the 4 GB limit of the USER for one run.
2. Measure before the design: `oneAt` of a made-up header with 8 functions and 3 inputs for each. It has a program of 8 x 8 pairs. If this alone gives RUN_OOM, a child for each issue is not enough, and the work for each build must become smaller.
3. Proposal for the repair: `allStep` starts one child langc for each issue, as `tarballs` starts `one` in s5-fetch.lang. The new entry `issueAt BASE FLOOR DIR` is `oneStep` without `alone` and `freed`, because RUNNING belongs to the parent. The child gives its IssueResult back by its exit code. The parent prints the text of the child, adds the result to the list, and keeps `stopped`, `finished` and the count of each result as they are.
   - Law first: code to result and back is the same for each of the nine results. One more code says that a build can still go on.
   - All other codes (125, a signal, a time-out of the child) stop the run, and RUNNING stays, as in `leftRunning`.
   - The time limit of the child must be longer than all builds of one issue (1 + `laterBuilds`), or a build goes on alone.
4. The red test is there: `all: exit 1`. After the repair run SCRATCH/s5c8-save.lang with a new ROOT in the background, then s5c8-see.lang. `allAt` has 500 s in the test (`buildRun`).

### What the main session must tell the USER
- Do not start `all`: it ends with exit 125 when the memory of its langc process is full. With 19 made-up crates this was after the 14th.
- After such an end, RUNNING and one `target` stay, and the next start is refused until they are deleted.
- `one` worked for each made-up crate that was tried alone. It was not tried with a header that has many functions.
- The other points of the section of round 4 are still true.

### Tools
- SCRATCH/s5c8-save.lang ROOT runs `main` and saves the full output in ROOT.out.txt (the job tool leaves out the middle). SCRATCH/s5c8-see.lang ROOT waits for that file and prints the FAIL lines with line numbers.

## FOURTH WORKFLOW, round 4 of 8 (history: parts 1 and 2 done, `main` not run)

### State (seen in this round, on the present text)
- `mcp__langc__check`: exit 0 for s5-compile-rules.lang, s5-compile.lang and s5-compile-test.lang. All laws hold.
- New entry `pairs` of the test file, ROOT SCRATCH/s5c8-pairs4: exit 0, 7 pass, 0 FAIL.
- `repairs`: NOT RUN in this round. Its last green run was in round 2, before part 2 changed s5-compile.lang.
- `main`: NOT RUN in rounds 1 to 4. The changed wanted values below come from the requirement and from counting the pieces, and no run has confirmed them.

### What changed
- Rules, lawIssueLine: the case of a closure that is not built now has the header `loneHeader` (only g, without an input). The wanted text is the same. twinHeader is a new case with `a-b-1: COMPILES`, because 2a builds g there as a second function.
- Red proof of lawNext: with `goodWithout` := `compilesWithout xs`, PATH_END in lawNext. With `ownFault` := `r`, PATH_END in lawNext. Both texts are back, and the check after that gave exit 0.
- Still not seen red alone: lawTwinPieces, lawLeftOut, lawLines, lawFewerLines, lawResultTexts, lawUnbuilt and lawPairLines. They hold on the present text.
- Test file, section 6e: `pairObjects`, `pairHeaderJson`, `pairRun`, `pairCases` and the entry `pairs`. `main` runs `pairCases` after `strayCases`. The cases are (a) to (e) of the list in the section of round 3. They were written after the implementation, so they were not seen red.

### Wanted values that changed in the test file, with the reason (NOT CONFIRMED by a run)
All come from 2a, 2b and 2c: the program has more pieces now, and the title in the log has another text.
- `expected expression, found @`: 4 => 6. Crate 11 has 2 inputs, so round_trip double double adds 2 cases.
- `this error originates in the macro`: 3 => 11. Uses of the closure in_macro: never_panics 1, same_as with itself 2, round_trip with itself 2, double then in_macro 2 + 2, in_macro then double 1 + 1.
- `(|n: u8| double(n))(start)` in `show`: 3 => 4, one round_trip piece.
- `E src/bin/compile.rs:` in the log of 3: 3 => 5. round_trip of the input "x" gives the error of the argument, and the error of u8 == &str.
- Log of 14: the title is `build without the pieces of ...` (1 time). Each pair with plain is there 2 times, in the title and in NOT USABLE AS A PAIR. `same_as plain` is there 3 times, because `same_as plain double` contains it.
- Log of 16: 2 titles. `same_as length double` and `same_as length plain` 3 times each (2 titles and the note), `same_as length` 7 times (these 6 and the piece with itself in the second title).

### Next edits
1. Part 3: run `main` with the new ROOT SCRATCH/s5c8-root4. It has the 80 old tests, the cases of 6d and the cases of 6e, so it can need more than 600 s. The result of a `background` job goes to the main session, and it is not known if a builder gets it.
2. For a red test, read the log below ROOT/out/s5-compile first. If one of the counts above is wrong, find in the log which piece gives the difference. Do not only put the seen number in the test.
3. Not measured: the time of a header with many functions. The limit is 1 + `laterBuilds` builds. In the cases of 6e each header needed at most 2 builds by design, but the number was not read from the logs.

### What the main session must tell the USER
- Do not start `one` or `all` until `main` gave 0 FAIL on this text.
- COMPILES does not say that each pair of functions can be compared. Read the line NOT USABLE AS A PAIR: the adapter cannot build a law with that pair.
- The line NO USABLE PAIR names a closure without an input that no build proves. It can be bad, and the result is still COMPILES. Look at that closure by hand.
- `returns` and `fails` are not built, because they need the call or the value of a law. The line NOT BUILT says it.
- If a run is stopped, the next start is refused until W/out/s5-compile/RUNNING is deleted. The refusal says which processes to look for first.

## FOURTH WORKFLOW, round 3 of 8 (history: part 2 was written, one old law was red; round 4 repaired it)

### State (all from `mcp__langc__check` on the present text)
- s5-compile-rules.lang: exit 1, PATH_END in lawIssueLine, line 467. The checker stops at the first red law, so the laws after line 467 are NOT CHECKED on this text: lawAskFor, lawResultWith, lawLeftOutOf, lawLaterBuilds, lawNext and all others there.
- s5-compile.lang: exit 1, only because it imports that law. Its own new text did not get to its check.
- s5-compile-test.lang: exit 0. It has no new test for part 2, and its wanted texts were not looked at.
- `repairs` and `main`: NOT RUN in this round. `main` did not run in rounds 1 to 3.

### Part 2: what is written
- All three faults are real, from reading s3-adapter.lang:54-64: `overPair` takes all entries with the last segment of each name, and it builds the closure of the second function on the inputs of the first.
- Rules, section 2: `Form` is never_panics, `sameAsItself`, `sameAs g` or `roundTrip g`. `pairPieces` makes same_as and round_trip for each ordered pair of names with `checksOfClaim` on the FULL list of entries, so the text is the text of the adapter (2a, 2b, 2c). Entries with the same last segment are one name, the segment (`claimName`).
- `LeftOut` is now a list of `PieceKey` (first function, form), not of names. `compilesWithout` has names only.
- Rules, section 8: `pairLines` gives the lines `NAME: NOT USABLE AS A PAIR: ...`, `NAME: NO USABLE PAIR, so no build proves the closure: ...` (an entry without an input, and each pair with it has an error) and `NAME: NOT BUILT, needs the call or the value of a law: returns fails`. `unbuiltNote` names a closure only if no piece builds it.
- Rules, section 12: `laterBuilds` limits the number of builds. `ownFault` takes the pairs out of HEADER FAULT. `goodWithout` keeps COMPILES if only pairs failed.
- same_as of one entry with itself still gives COMPILES WITHOUT same_as. For two entries with one last segment, it is a pair and gives NOT USABLE AS A PAIR.
- s5-compile.lang: `pairNote` in the file and on the screen, `attempts` counts `laterBuilds`, and the title in the log is now `build without the pieces of ...` (before: `build without the same_as pieces of ...`).

### Red and green, seen
- With `pairPieces := noCodePieces`: PATH_END in lawCodePieces (red). With the implementation, the check goes past lawCodePieces, lawTwinPieces, lawLeftOut, lawLines, lawFewerLines, lawResultTexts, lawUnbuilt and lawPairLines, and stops at lawIssueLine. Of these, only lawCodePieces was seen red, because the checker shows one law at a time.
- lawNext was NOT seen red for its 5 new cases: lawIssueLine stopped the check before it.
- Changed wanted values: smallHeader has 10 lines more (2 round_trip pieces), so its last line is 39, not 29. lawUnbuilt: g of twinHeader is built as a second function now (2a), so the note is gone there, and a header with only g has the note.

### Next edits
1. lawIssueLine, line 467 (its lines were not read). Its first wanted text `a-b-1: COMPILES, no input, so the closure is not built: g` is for twinHeader, and 2a makes that false. Keep the wanted text and give this result the header `(header "" (texts [""]) (fnEntries [fnEntry "g" "z" (texts [])]))`. Then check the rules and repair what comes after.
2. Red proof of lawNext: change the body of `goodWithout` to `compilesWithout xs` for one check (lawNext must be red), then put the text back and check again. The same with `ownFault` (body `r`).
3. Check s5-compile.lang.
4. Look in s5-compile-test.lang for `build without the same_as`, `so the closure is not built`, `compile.rs:` and exact full outputs. They can need the new texts. Give the reason in H for each one.
5. New tests, made-up crates: (a) an entry without an input whose closure fits as the second function gives COMPILES and no NO USABLE PAIR line, (b) two entries with one last segment and different types give COMPILES and `NOT USABLE AS A PAIR: same_as f f`, (c) round_trip with a type error does not change COMPILES, (d) a wrong closure in an entry without an input gives the NO USABLE PAIR line, (e) a borrow error of never_panics that a pair hides in the first build is still HEADER FAULT.
6. Run `repairs` with a new ROOT, then part 3. `main` can need more than 600 s: use `background`.
- One risk to look at: the limit of builds is 1 + `laterBuilds`, so 1 + 2 x (names)^2 when no two entries have the same last segment, each with up to 300 s after the first one. rustc usually gives all type errors in one build, but this was not measured.
- A script for `mcp__langc__run` needs an Entry definition; `def main : List Bytes -> Step` is refused (RUN_ENTRY). Copy the form at the end of s5-compile.lang.

### What the main session must tell the USER
- Do not start `one` or `all`: the script does not start now, because a law is red.
- COMPILES will not say that each pair of functions can be compared. Read the line NOT USABLE AS A PAIR: a law with that pair cannot be built by the adapter.
- If a run is stopped, the next start is refused until W/out/s5-compile/RUNNING is deleted. The refusal says which processes to look for first.

## FOURTH WORKFLOW, round 2 of 8 (history: part 1 is written, `repairs` was green on the text before part 2)

### State
- s5-compile-rules.lang: check exit 0 on the present text.
- s5-compile-test.lang: check exit 0 on the present text.
- s5-compile.lang: check exit 0 before the last edit (`mustRead`). After it, no separate check: the hook for the token budget refused it. But the `repairs` run below started this text, so it passed its type check and laws.
- `repairs`, ROOT SCRATCH/s5c8-green2, on the present text: exit 0, 16 pass, 0 FAIL.
- `main`: NOT RUN in rounds 1 and 2 of this workflow. So the changed `strayCases` and the changed wanted values of 1b are not run.

### Part 1: red proof, then the repair
- Red run on the old s5-compile.lang (ROOT SCRATCH/s5c8-red2, exit 1): probe.txt was `bad Some(0) false`, `bytes false` (1a). own-crate-6 gave CRATE FAULT with a second build below the floor, own-crate-14 was built again without same_as below the floor (1c). A new start after SIGINT gave COMPILES (1d). All three faults are real.
- 1a: `withInput` and `startedWith` in s5-compile.lang. The wrapper reads stdin to its end (cap 16777216) and gives the same bytes to rustc. Over the cap: exit 118, rustc does not start (tested: `over Some((Some(118), 0))`).
- 1a, seen in run SCRATCH/s5c8-green1 (exit 1): `readStdin` gives an error for /dev/null, and cargo gives /dev/null to `rustc -vV`. A probe with xargs showed the same; `fsRead` of /dev/fd/0 also gives an error; a pipe and an empty pipe are good. Repair: after a read error the input is empty, but `rustc -` without `--print` stops with exit 119 (`mustRead`, lawMustRead). The 119 path has a law and no run test.
- 1b: done in round 1. lawTally repaired now (E1).
- 1c: `withDisk` before each build in `attempt` and `asked`.
- 1d: `alone` makes W/out/s5-compile/RUNNING with /bin/ln, `freed` deletes it at a normal end. It stays after Ctrl-C, after a time limit of the tool and after a build that can still go on. lawRunning, lawStrayText.
- Laws lawStrayText, lawRunning, lawInputFault and lawMustRead were each seen red (PATH_END) before their implementation.

### Next edits
1. Check s5-compile.lang (exit code not seen after the last edit).
2. Part 2, not started. s3-adapter.lang lines 50 to 66 were not read in this round. The pieces are in s5-compile-rules.lang: `piecesOf` line 52, `lawCodePieces` 54, `lawLeftOut` 62, `programFor` 78, `formText` 159, the false reason near line 308, and the one entry of 2b at line 48. Write the law for the list of pairs first.
3. Part 3: `main` with a new ROOT. The old run needed less than 560 s, and there are 16 cases more now, so 600 s can be too short: use `background`.
4. Optional, for 1a: a run test for exit 119 (`/usr/bin/xargs WRAPPER RUSTC -`, xargs gives /dev/null).

### What the main session must tell the USER
- Do not start `one` or `all` before a later round says that part 2 is done and that `main` is green.
- If a run is stopped, the next start is refused until W/out/s5-compile/RUNNING is deleted. The refusal says which processes to look for first.

## FOURTH WORKFLOW, round 1 of 8 (history: all its edits for 1a, 1c, 1d and E1 are now in the three files)

### State
- `mcp__langc__check` of s5-compile-rules.lang: exit 1, PATH_END in lawTally (line 273), the last check of this round. s5-compile.lang imports it, so it does not run either. E1 repairs lawTally. The laws after lawTally were not checked on this text.
- The hook stopped all code edits at 114698 tokens of context. The first reading cost 95000 of them. Do not read the files again: read 3 lines of each file (the Edit tool needs that), then apply the edits below.
- 1b (signal 9): red first with lawResults (PATH_END). `killedOr` in s5-compile-rules.lang gives MEMORY only for the line of our wrapper. Another process with signal 9 gives `UNKNOWN: signal 9`, without a second look.
- s5-compile.lang has no change in this round.
- s5-compile-test.lang: new `repairCases` (6d) for 1a, 1c and 1d, in `smallCases` too, and the entry `repairs ROOT` that runs only these cases. The file passed its type check, because `repairs` started.
- `repairs` on SCRATCH/s5c8-red1: exit 1, 5 pass, 11 FAIL. This is NOT a red proof of 1a, 1c or 1d: each start of s5-compile.lang stopped with exit 126 at lawTally.
- `main` did not run on this text.

### Step 1: E1, then the red run
- E1, s5-compile-rules.lang: `MEMORY 2, DISK 4, UNKNOWN 9"` => `MEMORY 0, DISK 4, UNKNOWN 11"`. Check the file. Then run `repairs` with a new ROOT on the old s5-compile.lang (use `background`): the cases of 1a, 1c and 1d must be red for the correct reason.

### Step 2: 1c and 1d, OLD => NEW (all NOT CHECKED)
s5-compile-rules.lang:
- `def strayText : IssueName -> DirPath -> Text := fun (n : IssueName) (d : DirPath) =>` => `def strayText : IssueName -> DirPath -> DirPath -> Text := fun (n : IssueName) (d f : DirPath) =>`
- `delete {d}/target, then` => `delete {d}/target and {f}, then`
- `(strayText "a-b-1" "/b/x")` => `(strayText "a-b-1" "/b/x" "/b/RUNNING")`
- `delete /b/x/target, then start again." := refl` => `delete /b/x/target and /b/RUNNING, then start again." := refl`, and after that line: a law lawRunningText (write it first), `def runningPath : Base -> DirPath := fun (b : Base) => "{b}/out/s5-compile/RUNNING"` and `def runningText : DirPath -> Text := fun (f : DirPath) => "REFUSED: {f} exists. A run is going on, or a run was stopped before its end, and its cargo and rustc can go on. Look for them with: pgrep -fl 'harness-compile|rustc-limit-2048'. If there is none, delete {f} and each harness-compile/target, then start again."`

s5-compile.lang:
- `resultOf, strayText, LeftOut,` => `resultOf, strayText, runningPath, runningText, LeftOut,`
- `(strayText (nameOf j) (dirOf s j))` => `(strayText (nameOf j) (dirOf s j) (runningPath (first s)))`
- New line before `def asked`: `def withDisk : Site -> CompileJob -> IssueNext -> Past -> Step -> Step := fun (s : Site) (j : CompileJob) (k : IssueNext) (p : Past) (build : Step) => scriptBind Room Outcome (diskNow (placeOf s)) (fun (room : Room) => either (fun (_ : Unit) => build) (fun (_ : Unit) => tell noRoomText (ended s j k diskFull p)) room)`
- `def asked : Site -> CompileJob -> Past ->` => `def asked : Site -> CompileJob -> IssueNext -> Past ->`, and in the same line `(j : CompileJob) (p : Past) (b : BuildEnd) (k : SecondLook -> Step)` => `(j : CompileJob) (low : IssueNext) (p : Past) (b : BuildEnd) (k : SecondLook -> Step)`, `(fun (q : Question) => runBuild` => `(fun (q : Question) => withDisk s j low (withBuild p b (pair "" notAsked)) (runBuild`, `k (lookOf q e))) (askFor` => `k (lookOf q e)))) (askFor`
- `asked s j p b (fun` => `asked s j k p b (fun`
- In `attempt`: `(headerOf j)) (runBuild (wrapperPath` => `(headerOf j)) (withDisk s j k p (runBuild (wrapperPath`, and `(judged s j k rest p)) (judged` => `(judged s j k rest p))) (judged`
- Two new lines before the comment "The program that limits rustc is made again": `def alone : Site -> Step -> Step := fun (s : Site) (next : Step) => tried small (command ["/bin/mkdir", "-p", logDir s]) (written "{runningPath (first s)}.new" "a run of s5-compile.lang\n" (tried small (command ["/bin/ln", "{runningPath (first s)}.new", runningPath (first s)]) next (bad (runningText (runningPath (first s))))) (bad "REFUSED: {runningPath (first s)}.new cannot be written")) (bad "REFUSED: {logDir s} cannot be made")` (/bin/ln fails if the file is there, so two starts cannot both go on) and `def freed : Site -> Step -> Step := fun (s : Site) (next : Step) => tried small (command ["/bin/rm", "-f", "{runningPath (first s)}.new", runningPath (first s)]) next (bad "the run ended, but {runningPath (first s)} cannot be deleted")`
- In `withWrapper`: `(bad "REFUSED: the program for the memory limit ... {wrapperPath (first s)}")` => the same inside `(freed s ...)`
- `finished` gets a first argument `(s : Site)`, and its body is `freed s (tell (tallyText rs) (scriptPure Outcome (runEnd w rs)))`. In `oneStep` and `allStep`: `finished s ...`, and `withWrapper s (...)` goes inside `alone s (...)`.

s5-compile-test.lang, `strayCases`: the case "target stays, because cargo can go on" must also find `{r}/out/s5-compile/RUNNING` (`-a -e`), and the case that deletes the target of the stopped run must delete that file too.

### Wanted values that changed, with the reason (all from 1b: only our own wrapper proves the memory limit)
- Test: own-crate-9 MEMORY is now `UNKNOWN: signal 9`; the counts are MEMORY 0 and UNKNOWN 4. New line: the cause of 9.
- Laws: lawResults, lawResultTexts, lawResultWith (MEMORY for a foreign signal 9 is now UNKNOWN), and lawTally with E1. lawResultAfter has two new cases.

### Step 3: 1a (stdin of the wrapper)
1. Errand has `readStdin : Nat -> Script (Capped StdioErr Bytes)` (errand-lang/docs/PLAN.md:252). Find the arms of `Capped` first (`capOver` is one): errgrep "capOver" in errand-lang/SKILL.md and docs.
2. s5-compile.lang, entry `rustcLimit`: read stdin to its end (cap 16777216), then start the command with `procRun sp BYTES` in place of `procRun sp b""`. `started` of s4-rustc-limit.lang has the empty stdin, so write a new `startedWith` here. Import `finish`, `passedOf` and `RustcCommand` from s4-rustc-limit.lang, not its `cannotStart` (the name is used here). Over the cap or a read error: a message and a non-zero exit, never a cut input.
3. The test is there: "the wrapper passes stdin, output and exit code" (probe.txt must be `bad Some(1) true`, `good Some(0) true`, `bytes true`).
4. Then check the three files, run `repairs` with a new ROOT, and go to part 2.

### What the main session must tell the USER
- Do not start `one` or `all` before a later round says that part 1a and part 2 are done.
- At this moment the script does not pass its check (lawTally), so it does not start.

## THIRD WORKFLOW, round 6 of 6 (history: 80 pass, 0 FAIL on the text before the fourth workflow)

### State
- The present text (SHA256): s5-compile-rules.lang adf83361..., s5-compile.lang 0cd4e5cd..., s5-compile-test.lang c4c7c98c.... `mcp__langc__check` gave exit 0 for each of the three. `look` on W: exit 0.
- Full test run on this text: job-d89568e0-3, ROOT SCRATCH/s5c6-root7, exit 0, 80 pass, 0 FAIL. It ended in less than 560 s.
- The run before it (job-d89568e0-2, SCRATCH/s5c6-root6): exit 1, 79 pass, 1 FAIL. See "Wanted values".
- At the start the disk hook denied two checks (29.9 GiB free). Later there was more space again, without an action of this round. `[skip-disk]` was not used. At the end: 34.0 GiB free.
- Nothing is staged, and no git command ran. `one` and `all` were not started on W.

### The three faults of the first checker
1. An error with its place in the parent, but the program of the header fails. Repaired: for a CRATE FAULT, plain cargo is the second look, and the name of the failed crate decides (`programFailed`, `crateNamed`, `crateOrNot`). The note "the above error was encountered while instantiating" gives the line of the program (`instantiatedAt`). The words of the note agree with a real log (root6). Test: "the program of the header fails at a place in the parent".
2. A second look without an answer kept CRATE FAULT. Repaired: `resultAfter` gives UNKNOWN with the end of the second look. Shown by lawResultAfter (time-out, over the cap, cannot start, signal 15, exit 101 without a crate name). Only "over the cap" also ran with a real build.
3. procRun stops only its first process. Repaired: after a time-out of procRun, output over the cap, or a signal, `runBuild` calls `stray`: the log is written, `target` stays, the text "STOPPED: ..." is shown, and the run ends with exit 1. No other build starts. Tests: "a second look over the cap stops the run" and "target stays, because cargo can go on".
- Laws first: lawResultTexts, lawInstantiatedAt, lawAskFor, lawResultAfter and lawStrayText were each refused (PATH_END) before their definition was changed. The new test cases did not run on the old text.

### Wanted values that changed, with the reason
- Logs 12 and 6: "second build at " is now "second build with plain cargo: exit 101". Reason: the failed crate name is necessary for each CRATE FAULT, and only plain cargo prints it.
- The new case for fault 1 first wanted "CRATE FAULT" 0 times in the output. That was wrong: the last line of each run counts all results and always has "CRATE FAULT 0". It is now "own-crate-1: CRATE FAULT" 0 times. In the red run the result line was already "own-crate-1: HEADER FAULT: double input 1 (never_panics)".

### Memory limit and sccache (proved again in run root7)
- The 200 MiB constant gives COMPILES and the 2.3 GiB constant gives MEMORY, in one run.
- cargo starts each of the 5 rustc through our wrapper, and sccache starts none. The two controls without our wrapper do start sccache. cargocho with our wrapper does not start sccache.

### Not tested
- No checker has read the text of this round. The second checker (the same Rust text as the adapter) never ran, because of the disk.
- No real header of the 19 was built.
- In the test for fault 3, the run waits 25 s and then deletes `target`. It does not look for processes that are still alive.
- A second look with a time-out, and a `timeout` that does not end, have a law or a type only, no real build.

### Next steps (main session)
1. A checker for the present text: the three repairs, and the same Rust text as the adapter (entry `show DIR`, no build).
2. Then the USER decides about `one DIR` and `all` on W.

### What the main session must tell the USER
- The script is finished, and its own tests pass. Two checks are open: see step 1.
- `look` says "fetched" for all 19 crates.
- If a run shows "STOPPED", cargo and rustc can still run. Wait until they end, delete the `target` directory that the text names, and then start again. The issues after it have no result in that run.
- The limit of 2 GiB is for each rustc only, two at a time (`-j 2`). The linker, build scripts, cargo and cargocho have no limit. MEMORY does not show that a header is bad, because the adapter has no such limit.
- Seven `target` directories of older tests are below SCRATCH/p3 (a, b, c) and SCRATCH/p4 (e, g, h, i). This round did not make them and did not delete them. In the test roots s5v1-safe-root1, s5c6-root6 and s5c6-root7 a search to depth 6 found none.

## THIRD WORKFLOW, round 5 of 6 (history: its edits are now in the three files, with the changes named above)

### State
- `mcp__langc__check` was denied 3 times in this round (30.0, 29.9 and 29.9 GiB free, floor 30 GiB). No check, no `look` and no test ran. Nothing was deleted, and `[skip-disk]` was not used. The edits below are written from reading: NOT CHECKED.
- The last good result is still the one for the present text (SHA256 8ef55052..., 334c97de..., 9f8372f0...): exit 0, 75 pass, 0 FAIL (root4, and job-d89568e0-1 of the checker). It does not cover the three faults.
- Not looked at: `target` directories below SCRATCH/s5v1-safe-root1.
- Only one Bash call is allowed in a turn (hook). Put all other searches in one errand script. SCRATCH/s5c6-r4/probe.lang is such a script (not checked).

### The faults (all three accepted from reading, no red law yet)
1. An error with its place in the parent, but the program of the header is what fails: the name of the failed crate must decide. 2. A second look without an answer must give UNKNOWN, not CRATE FAULT. 3. If procRun stops `timeout`, cargo and rustc can go on: the run must stop, start no other build and keep `target`.

### How to apply: each edit is OLD => NEW for the Edit tool, with a short OLD that is there one time. Read 3 lines of each file first, no more.
Order: R laws with the stub, check, see the refusal; R definitions, check; C, check; T, check; `main`.

### s5-compile-rules.lang
- R1. Before the line `-- The warning before the first error and the note below an error do not count.` add:
  `def instantiatedAt : FullText -> List ErrorSite := fun (t : FullText) => bind (afterFirst (textSplit "\nnote: the above error was encountered while instantiating" "\n{t}")) (fun (part : Text) => option noSites (fun (l : Text) => siteOfCells (textSplit ":" l)) (listGet (bind (linesOf part) arrowLine) 0))`
  Before `def isFault : IssueResult -> Bool` add (the words of the note are from memory, compare with a real log):
  ``def constLook : FullText := "error[E0080]: evaluation failed\n --> /x/parent/src/lib.rs:3:9\n\nnote: the above error was encountered while instantiating `fn made_up::pick::<0>`\n  --> src/bin/compile.rs:10:32\n\nerror: could not compile `law_tests` (bin \"compile\") due to 1 previous error\n"``
  `def lawInstantiatedAt : Path (List ErrorSite) (listAppend (usedAt constLook) (instantiatedAt constLook)) (errorSites [elsewhere "/x/parent/src/lib.rs", inProgram 10]) := refl`
- R2. `bind (usedAt t) (fun (s : ErrorSite)` => `bind (listAppend (usedAt t) (instantiatedAt t)) (fun (s : ErrorSite)`
- R3. `(fun (l : Locator) => someQuestion (fullTextAt l)) (locatorOf (second b))` => `(fun (l : Locator) => someQuestion (boolIf (textEq (labelOf (resultOf x h b)) "CRATE FAULT") plainText (fullTextAt l))) (locatorOf (second b))`
  Law: `(builds [macroEnd, ` => `(builds [macroEnd, built (exited 101) "E src/bin/compile.rs:3:8  E0432  x\n{second macroEnd}", ` and `(maybeQuestions [someQuestion (fullTextAt "/x/parent/src/lib.rs:3"), ` => `(maybeQuestions [someQuestion plainText, someQuestion (fullTextAt "/x/parent/src/lib.rs:3"), `
- R4. Before `-- 10. The line of an issue and its file` add the eight definitions of R4 in the section of round 4 below (programFailed, crateNamed, Look, notAsked, lookedAt, lookText, crateOrNot, afterLook, then resultAfter), and this law. Stub for the refusal: resultAfter = `resultWith x h (lookText l) b`, which is the present behavior.
  `def looksOf : List Look -> List Look := fun (xs : List Look) => xs`, `def looked : Ending -> FullText -> Look := fun (e : Ending) (t : FullText) => lookedAt (built e t)`
  ``def lawResultAfter : Path (List IssueResult) (map (fun (l : Look) => resultAfter nothingLeftOut smallHeader l macroEnd) (looksOf [notAsked, looked (exited 101) constLook, looked (exited 101) (second unnamedEnd), looked (exited 101) "error: could not compile `made_up` (lib) due to 1 previous error\n", looked timedOut "", looked overCap "", looked cannotStart "", looked (signalled 15) "", looked (exited 101) ""])) (issueResults [crateFault (names ["/x/parent/src/lib.rs"]), headerFault (headerPlaces [entryAt "a::f" 1 neverPanics]), headerFault noPlaces, crateFault (names ["/x/parent/src/lib.rs"]), unknown timedOut, unknown overCap, unknown cannotStart, unknown (signalled 15), unknown (exited 101)]) := refl``
- R5. `(fun (ps : List HeaderPlace) => ": {textJoin "; " (map placeText ps)}")` => `(fun (ps : List HeaderPlace) => boolIf (isZero (listLen ps)) ": no line of the program is named, see the errors" ": {textJoin "; " (map placeText ps)}")`
  Law: `[notFetched, diskFull, compilesWithout (names ["a::f", "g"])]` => the same with `, headerFault noPlaces` before `]`; `"COMPILES WITHOUT same_as: a::f g"]` => `"COMPILES WITHOUT same_as: a::f g", "HEADER FAULT: no line of the program is named, see the errors"]`
- R6. Before `-- 11. The time of a build.` add `def strayText : IssueName -> DirPath -> Text := fun (n : IssueName) (d : DirPath) => "STOPPED: the build of {n} did not end by itself, so cargo and rustc can go on. Wait until they end, delete {d}/target, then start again."` and its law with "a-b-1" and "/b/x".

### s5-compile.lang (lines 76 to 107 were not read: if `runBuild` is called there too, it needs the new argument)
- C0. `askFor, resultWith, LeftOut,` => `askFor, Look, notAsked, lookedAt, lookText, resultAfter, resultOf, strayText, LeftOut,`
- C1, line 48. `(BuildEnd -> Step) -> Step := fun (w : WrapperPath) (l : BuildLimits) (c : Command) (k : BuildEnd -> Step)` => `(BuildEnd -> Step) -> (BuildEnd -> Step) -> Step := fun (w : WrapperPath) (l : BuildLimits) (c : Command) (stray k : BuildEnd -> Step)`. Then `k` => `stray` before `(built timedOut`, `(built overCap` and `(built (signalled n)`. The last one is new: if the first process ends by a signal, its cargo can go on too.
- C2. Before `def ended : Site` add `def runText : Site -> CompileJob -> Past -> Text := fun (s : Site) (j : CompileJob) (p : Past) => "{textJoin " " (inGroup (first (buildLimits s)) (limitedBuild (wrapperPath (first s)) (buildCommand (rootOf (placeOf s)) (nameOf j))))}\n\n{bodyOf p}"`; `ended` can use it.
- C3. Delete the old line `def withBuild` (66), because `asked` now needs it above. `def SecondLook : Type 0 := Prod Text FullText` => these four lines:
  `def SecondLook : Type 0 := Prod Text Look`
  `def lookOf : Question -> BuildEnd -> SecondLook := fun (q : Question) (e : BuildEnd) => pair "\n{questionText q}: {endingText (first e)}\n" (lookedAt e)`
  `def withBuild : Past -> BuildEnd -> SecondLook -> Past := fun (p : Past) (b : BuildEnd) (f : SecondLook) => past (foundOf p) "{bodyOf p}{second b}{first f}{lookText (second f)}" "{second b}{first f}{fromError (lookText (second f))}\n{shownOf p}"`
  `def leftRunning : Site -> CompileJob -> IssueResult -> Past -> Step := fun (s : Site) (j : CompileJob) (r : IssueResult) (p : Past) => logged s j r (runText s j p) (tell "{issueLine (nameOf j) (headerOf j) r}{errorPart r (shownOf p)}" (bad (strayText (nameOf j) (dirOf s j))))`
- C4, `asked`. `option (k (pair "" ""))` => `option (k (pair "" notAsked))`; `(fun (e : BuildEnd) => k (pair "\n{questionText q}: {endingText (first e)}\n" (second e)))) (askFor` => `(fun (e : BuildEnd) => leftRunning s j (resultAfter (leftOf p) (headerOf j) (lookedAt e) b) (withBuild p b (lookOf q e))) (fun (e : BuildEnd) => k (lookOf q e))) (askFor`
- C5, `judged`. `(resultWith (leftOf p) (headerOf j) (second f) b)` => `(resultAfter (leftOf p) (headerOf j) (second f) b)`. `attempt`: `(nameOf j)) (judged s j k rest p)) (judged` => `(nameOf j)) (fun (e : BuildEnd) => leftRunning s j (resultOf (leftOf p) (headerOf j) e) (withBuild p e (pair "" notAsked))) (judged s j k rest p)) (judged`. Correct the comments of lines 42 and 63.

### s5-compile-test.lang
- T1, lines 141 and 142: `"\nsecond build at " 1` => `"\nsecond build with plain cargo: exit 101\n" 1`. Reason: R3 asks plain cargo for each CRATE FAULT. The count 3 of "this error originates" in line 141 can change for the same reason: read log 12 before you change it.
- T2. Before `-- 7. The other cases.` add (header 1 stays: `double` is generic here, so the parent builds and `double::<u8>` fails in the program):
  `def constFaultLibrary : RustText := "pub fn double<T: Into<u8>>(n: T) -> u8 \{\n    const \{ assert!(std::mem::size_of::<T>() > 1) };\n    let m: u8 = n.into();\n    m.wrapping_mul(2)\n}\n"`
  `def manyWarnings : RustText := "{constFaultLibrary}pub fn many() \{\n{fold (fun (_ : Unit) (rest : Text) => "{rest}{rest}") "    let x = 1;\n" ELEVEN}}\n"`, where ELEVEN is a List Unit with 11 units: 2048 warnings of about 260 bytes, so more than 400000 bytes.
  `strayCases`, in the form of `memoryCases`, each with putText of parent/src/lib.rs of crate 1: (a) constFaultLibrary, `oneAt` 1: exit 1, "own-crate-1: HEADER FAULT: " 1, "CRATE FAULT" 0. (b) manyWarnings, `allAt`: exit 1, "own-crate-1: UNKNOWN: output over the cap\n" 1, "STOPPED: the build of own-crate-1 did not end by itself" 1, "own-crate-2: " 0. (c) `/bin/test -e` of its `target`: exit 0. (d) sleep 25, put `libraryOf 1` back, delete that `target`.
- T3. After `  sccacheCases r,` add `  strayCases r,`. Then `main` with ROOT SCRATCH/s5c6-root5, in the background: the new cases add about one minute to a run that was below 600 s.

### What the main session must tell the USER
- Two rounds in a row did no work because free disk is below 30 GiB (29.9 GiB at the end). Only the USER can decide what to delete. Do not start round 6 before there is more, better 35 GiB: it is the last round, and it needs checks and about 10 minutes of small builds.
- Do not start `one` or `all` on W yet. "Two at a time" is not sure when the output of a build is over 400000 bytes (fault 3), and CRATE FAULT can be wrong (faults 1 and 2).
- The limit of 2 GiB is for each rustc only. The linker, build scripts, cargo and cargocho have no limit. MEMORY does not show that a header is bad, because the adapter has no such limit.
- No real header of the 19 was built. `all` needs the crates of the download in W/crates. The second checker did not run (disk).

## THIRD WORKFLOW, round 4 of 6 (history: its R4 definitions are still needed, the other edits are replaced by the text above)

### State
- `mcp__langc__run` was denied: "only 30.0GiB free on the Data volume, below the 30GiB floor". The marker `[skip-disk]` was not used. Step 0 of the next round: free disk above the floor, with some GiB to spare for the test builds.
- Ran in this round: check of s5-compile-rules.lang, exit 0. Checks of the other two files and my own test run: not run. The three files have the SHA256 values of round 3 (8ef55052..., 334c97de..., 9f8372f0...).
- The job of the checker, job-d89568e0-1, ended: exit 0, 75 pass lines, no FAIL line, on this same text. No job is left. Its root is SCRATCH/s5v1-safe-root1. Its tests say that `target` is deleted; nobody looked at the directory.
- The three faults below were read in the source and are accepted as real. No red law was run for them yet.

### Fault 1: an error with its place in the parent, but the program of the header is what fails
The crate that failed must decide. Plain cargo ends with "could not compile NAME (TARGET)"; the program is `law_tests` (bin "compile"). NOT SEEN: if `cargocho --full` also prints that line. So a CRATE FAULT with an error line gets the plain cargo question.
### Fault 2: a second look without an answer keeps CRATE FAULT. It must be UNKNOWN with the end of that look.
### Fault 3: over the cap, procRun stops only `timeout`; cargo and rustc can go on while the next build starts. The same is true when procRun has its own time-out. Decision: the run then stops, starts no other build and does not delete `target`.

### Edits in s5-compile-rules.lang (line numbers of the present text; NOT CHECKED). Laws first, see the refusal, then the definitions.
- R1, after line 327: `def instantiatedAt : FullText -> List ErrorSite := fun (t : FullText) => bind (afterFirst (textSplit "\nnote: the above error was encountered while instantiating" "\n{t}")) (fun (part : Text) => option noSites (fun (l : Text) => siteOfCells (textSplit ":" l)) (listGet (bind (linesOf part) arrowLine) 0))`. The words of the note are from memory: compare them with a real log.
- R2, line 354, `usedPlaces`: bind over `(listAppend (usedAt t) (instantiatedAt t))` and not only `(usedAt t)`.
- R3, line 350, `askFor`: for the label CRATE FAULT use `option noQuestion (fun (_ : Locator) => someQuestion plainText) (locatorOf (second b))`; HEADER FAULT keeps `fullTextAt`. In lawAskFor the first wanted value becomes `someQuestion plainText`. Reason: only the name of the failed crate decides (fault 1).
- R4, after line 376:
  `def programFailed : FullText -> Bool := saysOne (texts ["could not compile `law_tests` (bin \"compile\")"])`
  `def crateNamed : FullText -> Bool := saysOne (texts ["could not compile `", "failed to run custom build command for `"])` (ask it only after programFailed)
  `def Look : Type 0 := Option BuildEnd`, `def notAsked : Look := none`, `def lookedAt : BuildEnd -> Look := fun (e : BuildEnd) => some e`, `def lookText : Look -> FullText := fun (l : Look) => option "" (fun (e : BuildEnd) => second e) l`
  `def crateOrNot : BuildEnd -> IssueResult -> IssueResult := fun (e : BuildEnd) (r : IssueResult) => boolIf (saysOne (texts [killText, signalLine 9]) (second e)) tooMuchMemory (boolIf (programFailed (second e)) (headerFault noPlaces) (boolIf (crateNamed (second e)) r (unknown (first e))))`
  `def afterLook : IssueResult -> BuildEnd -> IssueResult := fun (r : IssueResult) (e : BuildEnd) => boolIf (textEq (labelOf r) "CRATE FAULT") (crateOrNot e r) r`
  `def resultAfter : LeftOut -> Header -> Look -> BuildEnd -> IssueResult := fun (x : LeftOut) (h : Header) (l : Look) (b : BuildEnd) => option (resultOf x h b) (fun (e : BuildEnd) => afterLook (resultWith x h (second e) b) e) l`
- lawResultAfter, all with `nothingLeftOut smallHeader` and macroEnd: notAsked = crateFault of the parent; exit 101 with an error in the parent, the note of R1 with ` --> src/bin/compile.rs:10:32` and the program named = headerFault [entryAt "a::f" 1 neverPanics]; the program named and no place = headerFault noPlaces; `made_up` (lib) named = crateFault; timedOut, overCap, cannotStart, signalled 15 and exited 101, each with "" = unknown of that end.
- R5, line 238, `detailOf`, for an empty list of places: ": no line of the program is named, see the errors". Add `headerFault noPlaces` to lawResultTexts.
- R6: `strayText : IssueName -> DirPath -> Text` with its law: "STOPPED: the build of NAME did not end by itself, so cargo and rustc can go on. Wait until they end, delete DIR/target, then start again."

### Edits in s5-compile.lang (NOT CHECKED). Import the new names; `resultOf` too.
- C1, line 48: `runBuild` gets one more argument before `k`, `(stray : BuildEnd -> Step)`. The time-out of procRun and the over-cap case call `stray`, all other cases call `k`.
- C2, line 64: `SecondLook := Prod Text Look`. In `withBuild` use `lookText (second f)`. In `judged` use `resultAfter (leftOf p) (headerOf j) (second f) b`.
- C3, after line 62: `leftRunning : Site -> CompileJob -> IssueResult -> Past -> Step`: like `ended`, but without `cleaned` and with `bad (strayText (nameOf j) (dirOf s j))` in the place of `k r`.
- C4: in `attempt`, stray e = `leftRunning s j (resultOf (leftOf p) (headerOf j) e) (withBuild p e (pair "" notAsked))`. In `asked`, stray e = `leftRunning` with `resultAfter ... (lookedAt e) b` and the second look in the log. Correct the comments of lines 42 and 63.

### Tests to add in s5-compile-test.lang (this round did not read that file: look at how a crate is made)
- Parent `pub fn pick<const N: usize>(n: u8) -> u8 { const { assert!(N > 0) }; n }`, header closure `pick::<0>(n)`: wanted HEADER FAULT. Control: "a crate fault stays after the second build" must still pass. A wanted title "second build at" can change to "second build with plain cargo" for a CRATE FAULT, because of R3.
- The same parent with very many unused functions (plain cargo over 400000 bytes): wanted "STOPPED" and no build after it. Make it the last build of `main`, wait, then delete its `target`.
- Then `main` with a new ROOT, SCRATCH/s5c6-root5. SCRATCH/s5c6-r4/probe.lang searches the logs of root4 for the failed crate names and lists the definitions of the test file. It did not run and was not checked.

### What the main session must tell the USER
- Free disk is at the 30 GiB floor, so no build and no test can run until there is more.
- Do not start `one` or `all` on W yet. "Two at a time" is not sure when the output of a build is over 400000 bytes (fault 3), and CRATE FAULT can be wrong (faults 1 and 2).
- The limit of 2 GiB is for each rustc only. The linker, build scripts, cargo and cargocho have no limit. MEMORY does not show that a header is bad, because the adapter has no such limit.
- No real header of the 19 was built. `all` needs the crates of the download in W/crates. The second checker did not run (disk).

## THIRD WORKFLOW, round 3 of 6 (history: parts 1, 2 and 3 are done; its next steps are replaced by the text above)

### State
- Checks in this round: s5-compile-rules.lang exit 0, s5-compile.lang exit 0, s5-compile-test.lang exit 0.
- Full test run 1, ROOT SCRATCH/s5c6-root3: exit 1, 74 pass, 1 FAIL.
- Full test run 2, ROOT SCRATCH/s5c6-root4, on the present text: exit 0, 75 pass, 0 FAIL. Both runs ended within the 600 s of a foreground run.
- SHA256 of the text of run 2: s5-compile-rules.lang 8ef55052..., s5-compile.lang 334c97de..., s5-compile-test.lang 9f8372f0.... If one of them is different, this result does not cover it.
- `one` and `all` were not started on W. `look` was not started on W in this round.

### The one change of this round (s5-compile-test.lang, line 187)
- FAIL "cargo starts each rustc with our wrapper": exit 0 as wanted, but the test wanted 4 lines "Running" and the log had 5.
- Cause: the old count of 4 was a guess, and it left out `issue_harness`, a dependency of the harness. The 5 lines are killer, issue_harness, made_up, law_tests and compile. Each one started through ROOT/out/s5-compile/rustc-limit-2048.
- The requirement is "each rustc of the crate and of its dependencies". So the wanted value is now 5 for all "Running" lines and 5 for those with our wrapper, and the test names all 5 crates (before: only killer and made_up). The test is stricter than before.
- No law and no other test was changed. The other guesses of round 2 were right.

### Proof of the memory limit (both in run 2, and also in run 1)
- 200 MiB constant in made_up: COMPILES. 2.3 GiB constant: MEMORY, with the line `rustc-limit: rustc was stopped (signal: 9)` in log 1.
- Not shown: what the 2.3 GiB constant does without the wrapper. That run would break the limit of the USER, so nobody did it. The signal 9 is the evidence; there is no control for it.

### Proof for sccache (run 2)
- `sccache` in PATH was a link to /usr/bin/false. Without RUSTC_WRAPPER, cargo and cargocho both gave exit 101 with the text "`sccache ".
- With our wrapper, cargo, cargocho and `oneAt` ended well, and the text "sccache " was not in the output of the two direct builds.
- The 5 "Running" lines were seen with plain cargo only. For cargocho the evidence is that the build ends well with the bad sccache, and that log 1 shows our wrapper on the rustc of made_up.

### Exact next steps
1. The two checkers look at the three files. If one gives a fault: first a law or a test that is red, then the repair, then `main` with a new ROOT (SCRATCH/s5c6-root5).
2. There is no other open edit.

### Open
- `WrapperPath` is only another name for Text. Nobody found out if errand-lang can declare a precise type there. This round did not look.

### What the main session must tell the USER
- The USER accepted "a limit of 2 GiB per rustc process, two at a time". Only each rustc gets it. The linker, build scripts, cargo and cargocho have no limit, because `taskpolicy -m` does not reach a child process. This is not a hard limit of 4 GB for the full build.
- A crate that needs more than 2 GiB for one rustc gets MEMORY here. The adapter has no such limit, so MEMORY does not show that the header is bad.
- The tests use only small made-up crates. No real header of the 19 was built, so there is no result for a real header yet.
- `all` on W needs the crates of the USER's download in W/crates.

### Clean up
No `target` directory is left below s5c6-root3 and s5c6-root4 (1724 KiB each; they hold the logs). Free disk: 32922488 KiB (31.4 GiB), and the disk hook stops commands below 30 GiB: only 1.4 GiB is left before that. SCRATCH/s5c6-r3/look.lang shows the directories, the disk and the digests; it changes nothing. SCRATCH/s5c6-r2, s5c6-probe and s5c4-root1 are from earlier rounds and were not looked at.

## SECOND WORKFLOW, round 4 of 5 (history: its step 1 is answered above, and D is replaced by the text above)
The hook `[sub-budget]` stopped this round at its 7th call (112292 tokens). The four broken definitions of round 3 are restored. No stub is left. Two tests are red, and D was not tried.

### State: what ran in this round
- Check of the final text: s5-compile-rules.lang exit 0, s5-compile.lang exit 0, s5-compile-test.lang exit 0.
- Red seen with the stub, each at its own law, before the repair: lawResultWith, lawWithRoom, lawLeftOutOf, lawNext.
- Tests, ROOT /private/tmp/claude-501/s/293635483594/scratchpad/s5c4-root1: exit 1, 58 pass, 2 FAIL.
- FAIL 1: `the cause of 17` (test file line 105). FAIL 2: `the log of a compiler stopped with signal 6` (line 141). Both want the text `(signal: 6, SIGABRT` one time. That text was written from memory.
- `look` on W: exit 0, 19 lines, all NOT FETCHED, SHA256 68e8189107c0fee7ffe58674eaffd6999ca58b5c5ac973568f6f9cd459813304. `one` and `all` were not started on W.

### The points
- A: done, tested (crates 14, 15, 16 pass, screen and log).
- B: done. Tested: the words of a full disk (crate 19). The room after a failed build has only lawWithRoom, no test with a real build.
- C: tested for the linker (crate 18: the cause is on the screen and in the log). For a compiler that was stopped (crate 17) the cause is NOT proved: see FAIL 1 and 2.
- E: linker failure passes. Signal 6: the result `UNKNOWN: exit 101` passes, the text of the cause does not.
- D: OPEN. No way was tried in rounds 1 to 4. There is no memory limit.

### Step 1: the two red tests
The real text was not seen: the test output cuts it, and the hook refused the search. Seen: the FIRST build of 17 (cargocho) already prints `error: could not compile` with `Caused by:` and the rustc command. So the text is possibly there two times (first build and plain cargo). This is a guess. Look first:
`errgrep -n -o "signal: [0-9]+[^)]*\)" /private/tmp/claude-501/s/293635483594/scratchpad/s5c4-root1/out/s5-compile/own-crate-17.txt`
- Two times in the log: correct the counts at lines 105 and 141 to the seen numbers (`wantedLine` always wants 1; line 98 shows the form with another count). The screen has only 20 lines of the error, so look at its count by itself.
- Not there: then point C is not repaired for a stopped compiler. Repair s5-compile.lang (`asked`, `withBuild`), not the test.
Then check the test file and run the full suite with a new ROOT (s5c5-root1, `timeout_seconds` 600). Do not read the three files in full: that used about 60000 tokens in this round.

### Step 2: D, in its own builder
Read s5-compile.lang lines 36 to 76, `buildCommand` in the rules file (line 289), and the paragraph `D.` of round 1 below. If there is no builder for it, the USER must decide. Question: is a limit of 2 GB for each rustc enough, although the linker, build scripts and cargo stay without a limit? That such a wrapper works in this build is not proved.

### Clean up
s5c4-root1 is still there, because its log 17 is necessary for step 1. Delete it after step 1. That all its `target` directories are gone was tested for two crates only.

## SECOND WORKFLOW, round 3 of 5 (history: its steps 1 and 2 ran in round 4, and the four definitions are restored).
The hook `[sub-budget]` stopped this round at its 9th message (120101 tokens). FOUR DEFINITIONS IN s5-compile-rules.lang ARE BROKEN ON PURPOSE (for red checks) AND MUST BE RESTORED FIRST.

### State
- s5-compile-rules.lang: R1 to R9 and I1 to I9 are in the file. It has NO passing check yet: the last check stopped at lawResultWith with an unknown name (a lost space). The space is repaired, and no check ran after that.
- s5-compile.lang: C1 to C7 are in the file. It was never checked on its own text: its check stopped at the same error of the rules file.
- s5-compile-test.lang: T1 to T5 are in the file. Its check passed (exit 0). NO test ran in the second workflow. The 46 passed tests are of the first workflow, before these changes.
- Red seen with the stub: lawLeftOut (formsOf), lawResults (saysDisk and crateOfLine), lawQuestionCommand, lawFromError, lawAskFor. Red NOT seen: lawResultWith, lawWithRoom, lawLeftOutOf, lawNext. The four broken definitions are for these.
- `look` on W did not run in the second workflow. D: nothing was tried in rounds 1 to 3. E: tests are written, not run.

### Step 1, one message: Read s5-compile-rules.lang offset 350 limit 5, then in this order
1. Check of s5-compile-rules.lang. Wanted: PATH_END at lawResultWith.
2. Edit `boolIf (saysDisk f) (resultOf x h b) (` to `boolIf (saysDisk f) diskFull (`. Check. Wanted: PATH_END at lawWithRoom.
3. Edit `(fun (_ : Unit) => r) room)` to `(fun (_ : Unit) => diskFull) room)`. Check. Wanted: PATH_END at lawLeftOutOf.
4. Edit `=> bind ps sameEntry` to `=> distinctTexts (bind ps sameEntry)`. Check. Wanted: PATH_END at lawNext.
5. Edit `boolIf false (again` to `boolIf (onlySame (faultPlaces r)) (again`. Check. Wanted: pass.
6. Check of s5-compile.lang. Its new text is section 3, from `def Past` to `def attempts`, and `buildOne`.
Edits and checks in one message ran in their order. If a check gives another law than the wanted one, look at that law first.
Trap: an Edit whose new text ended with a space lost that space (`resultWith nothingLeftOut smallHeader ` became `smallHeadersampleFull`). Do not end a new text with a space.

### Step 2: the tests
`mcp__langc__run` with program W/s5-compile-test.lang, args [ROOT], timeout_seconds 600. ROOT must not exist, its parent must exist: /private/tmp/claude-501/s/293635483594/scratchpad/s5c3-root1.
- These wanted texts are not seen in a real output, they are from memory: `(signal: 6, SIGABRT` (17) and `library 'no_such_library' not found` (18), each one time on the screen and one time in the log. If the real words or the count differ, look at the output and correct the test. Do not take the case out.
- 14 to 16 test A, 17 and 18 test C and E, 19 tests B. T6 stays: the room after a build has only lawWithRoom.
- Then run `look` of s5-compile.lang on W (no arguments), and delete ROOT if the target directories are not deleted.

### Decisions of this round
- `causeFloor` in s5-compile.lang is 1 GiB (1048576 KiB). After a failed build, DISK needs less than 1 GiB of free disk, or the words of the system in the text. The floor of the run (30 GiB plus 300 MiB) is only 0.9 GiB below the free disk that round 1 read. With that floor, a normal HEADER FAULT would become DISK and stop all issues after it. The floor of the run is still read before each crate.
- A result UNKNOWN with an exit code gets one more build with plain cargo, 300 s, the same settings. The exit code of the first build stays the result.
- COMPILES WITHOUT same_as can need more than two builds: at most one for each entry and one more. The builds after the first have 300 s each.

### Step 3: D
The design is in `D.` below, in the section of round 1. It is not tried and not proved. It needs its own builder with a short prompt: the wrapper below 2048 MB, then the proof. The wrapper does not limit the linker, build scripts or cargo, so it is not a hard limit of 4 GB for the full build. The USER must decide if that is enough.

## SECOND WORKFLOW, round 2 of 5: NOT DONE. s5-compile-rules.lang IS HALF CHANGED AND DOES NOT CHECK NOW.
The hook `[sub-budget]` stopped this round at its 4th message (116973 tokens). NO check and NO test ran. No law was seen refused. Everything below is by reading only.
- `s5-compile-rules.lang`: 25 edits are in the file (sections 2 to 6). `resultOf` is used but NOT defined. `formsOf` and `saysDisk` are STUBS on purpose. Sections 9 and 11 still use the old arguments.
- `s5-compile.lang` and `s5-compile-test.lang`: not changed. They do not fit the new rules file until C and T below are done.
- D is open, nothing was tried. E has a test design below. Point 9 of the reply (`look` on W) must run again at the end.

### Order for the next round (do NOT read the three files in full; that used the budget)
1. One message: read rules lines 150-190 and the lines from `isFault` to the end; R1-R9 as Edits; then `mcp__langc__check` as the last call (red run; it must refuse the stubs).
2. I1-I9, then check. 3. C1-C7, check of s5-compile.lang; T1-T6, check of s5-compile-test.lang. 4. Test run with a new ROOT below $TMPDIR and `timeout_seconds` 600.

### Decision for A
Not one second build with only never_panics, but: leave out the same_as pieces of the entries that have a fault, build again, repeat until no fault is in same_as alone (at most entries + 1 builds, the later ones with 300 s). Reason: a type error also hides a borrow error in the same_as piece of ANOTHER entry (same_as uses the input two times, so an input that moves is E0382). With one second build that entry would look good. All never_panics pieces are in each build, so the borrow error of point A is reported.

### Already in the rules file
`LeftOut`, `nothingLeftOut`, `isLeftOut`, `formsOf` (stub); `LeftOut` is the first argument of entryCodePieces, piecesOf, programFor, blockLines, linePlaces, placeOfLine, markedLines, ownPlaces, failedBuild, resultByEnd; `LastResult`, `compilesWithout`, `diskWords`, `saysDisk` (stub), `isGoodEnd`; laws lawLeftOut and lawFewerLines; new samples in sampleBuilds, sampleResults, lawResultTexts, lawTally, lawRunEnd. `could not compile serde` alone is now UNKNOWN in the samples (point B asks for it).

### R: left in the rules file, with stubs
R1. Before `-- Lines of the program of smallHeader:` add
`def resultOf : LeftOut -> Header -> BuildEnd -> IssueResult := fun (x : LeftOut) (h : Header) (b : BuildEnd) => boolIf (boolAnd (boolNot (isGoodEnd (first b))) (saysDisk (second b))) diskFull (resultByEnd x h b)`
R2. Import of s5-fetch-rules.lang: add `Room, enough, tooLittle`.
R3. Replace the comment `-- The second build is only for ...` and the line of `askFor` by
```
-- A second build has two uses. A fault with an error line of another crate: the full text of rustc at that place.
-- A failed build without a cause: all the text of plain cargo, because cargocho does not give the text of the linker or of a compiler that was stopped.
def Question : Type 0 := Sum Locator Unit
def fullTextAt : Locator -> Question := fun (l : Locator) => inl l
def plainText : Question := inr unit
def noQuestion : Option Question := none
def someQuestion : Question -> Option Question := fun (q : Question) => some q
def maybeQuestions : List (Option Question) -> List (Option Question) := fun (xs : List (Option Question)) => xs
def plainCommand : Root -> IssueName -> Command := fun (root : Root) (n : IssueName) => buildCommand root n
def questionCommand : Root -> IssueName -> Question -> Command := fun (root : Root) (n : IssueName) (q : Question) => either (fun (l : Locator) => fullCommand root n l) (fun (_ : Unit) => plainCommand root n) q
def lawQuestionCommand : Path (List Command) (commandsOf [questionCommand "/b/crates" "a-b-1" (fullTextAt "/x/parent/src/lib.rs:3"), questionCommand "/b/crates" "a-b-1" plainText]) (commandsOf [
  fullCommand "/b/crates" "a-b-1" "/x/parent/src/lib.rs:3",
  command ["/usr/bin/env", "CARGO_HOME=/b/crates/cargo-home", "RUSTC_WRAPPER=", "CARGO_NET_OFFLINE=true", "/Users/oobi/.cargo/bin/cargo", "build", "--offline", "-j", "2", "--manifest-path", "/b/crates/a-b-1/harness-compile/Cargo.toml", "--bin", "compile"]]) := refl
def questionText : Question -> Text := fun (q : Question) => either (fun (l : Locator) => "second build at {l}") (fun (_ : Unit) => "second build with plain cargo") q
-- Plain cargo also prints the warnings of the parent crate. The lines for the screen start at the first error.
def fromError : FullText -> FullText := fun (t : FullText) => t
def lawFromError : Path (List FullText) (texts [fromError "warning: a\n --> x\n\nerror: b\n  c\nerror[E1]: d\n", fromError "a\nb\n", fromError "error: x\n"]) (texts ["error: b\n  c\nerror[E1]: d\n", "a\nb\n", "error: x\n"]) := refl
def noCause : IssueResult -> Bool := fun (_ : IssueResult) => false
def askFor : LeftOut -> Header -> BuildEnd -> Option Question := fun (x : LeftOut) (h : Header) (b : BuildEnd) => boolIf (noCause (resultOf x h b)) (someQuestion plainText) (boolIf (isFault (resultOf x h b)) (option noQuestion (fun (l : Locator) => someQuestion (fullTextAt l)) (locatorOf (second b))) noQuestion)
def unnamedEnd : BuildEnd := built (exited 101) "error: could not compile `law_tests` (bin \"compile\")\n"
```
R4. `lawAskFor`: type `List (Option Question)`, `maybeQuestions (map (askFor nothingLeftOut smallHeader) ...)`; after the 5 samples add `unnamedEnd, built (exited 101) "{second unnamedEnd}No space left on device\n", built (signalled 15) ""`; results `[someQuestion (fullTextAt "/x/parent/src/lib.rs:3"), noQuestion, noQuestion, noQuestion, noQuestion, someQuestion plainText, noQuestion, noQuestion]`.
R5. `usedPlaces` and `resultWith` get `(x : LeftOut)` as first argument and give it to placeOfLine, resultOf, ownPlaces, usedPlaces.
R6. `lawResultWith`: `nothingLeftOut` before each `smallHeader`; 4 more samples, all with `nothingLeftOut smallHeader`: text "error: linking with `cc` failed: exit status: 1\n" and unnamedEnd = `unknown (exited 101)`; text "Caused by:\n  process didn't exit successfully: `rustc` (signal: 9, SIGKILL: kill)\n" and unnamedEnd = tooMuchMemory; text "error: failed to write x: No space left on device (os error 28)\n" and unnamedEnd = diskFull; the same words and macroEnd = diskFull.
R7. `lawEndOf`: `resultOf nothingLeftOut smallHeader`.
R8. New section at the end of the file:
```
-- 12. After each build: the result of the issue, or one more build without the same_as pieces that have an error.
-- After a failed build the disk is read again. Too little room is DISK, because the failure can come from it.
def withRoom : Room -> IssueResult -> IssueResult := fun (_ : Room) (r : IssueResult) => r
def lawWithRoom : Path (List IssueResult) (issueResults [withRoom enough compiles, withRoom tooLittle compiles, withRoom enough (unknown (exited 101)), withRoom tooLittle (unknown (exited 101)), withRoom tooLittle (headerFault (headerPlaces [inImports])), withRoom tooLittle tooLong]) (issueResults [compiles, compiles, unknown (exited 101), diskFull, diskFull, diskFull]) := refl
def sameEntry : HeaderPlace -> List FnPath := fun (p : HeaderPlace) => either (fun (_ : Unit) => names []) (fun (a : Sum BlockNo (Sum EntryPlace LineNo)) => either (fun (_ : BlockNo) => names []) (fun (b : Sum EntryPlace LineNo) => either (fun (e : EntryPlace) => either (fun (_ : Unit) => names []) (fun (_ : Unit) => names [first e]) (second (second e))) (fun (_ : LineNo) => names []) b) a) p
def leftOutOf : List HeaderPlace -> LeftOut := fun (_ : List HeaderPlace) => nothingLeftOut
def sameFaults : List HeaderPlace := headerPlaces [entryAt "a::f" 1 sameAsItself, entryAt "a::f" 2 sameAsItself]
def lawLeftOutOf : Path LeftOut (leftOutOf (listAppend sameFaults (headerPlaces [inImports, inCases 1, aroundLine 4, entryAt "h" 1 neverPanics, entryAt "g" 1 sameAsItself]))) (names ["a::f", "g"]) := refl
def faultPlaces : IssueResult -> List HeaderPlace := fun (r : IssueResult) => either (fun (_ : Unit) => noPlaces) (fun (r2 : Sum (List HeaderPlace) (Sum (List SourcePath) (Sum Unit (Sum Unit (Sum Unit (Sum Unit LastResult)))))) => either (fun (ps : List HeaderPlace) => ps) (fun (_ : Sum (List SourcePath) (Sum Unit (Sum Unit (Sum Unit (Sum Unit LastResult))))) => noPlaces) r2) r
def onlySame : List HeaderPlace -> Bool := fun (ps : List HeaderPlace) => boolAnd (boolNot (isZero (listLen ps))) (isZero (listLen (filter (fun (p : HeaderPlace) => isZero (listLen (sameEntry p))) ps)))
def Next : Type 0 := Sum IssueResult (List HeaderPlace)
def decided : IssueResult -> Next := fun (r : IssueResult) => inl r
def again : List HeaderPlace -> Next := fun (ps : List HeaderPlace) => inr ps
def nexts : List Next -> List Next := fun (xs : List Next) => xs
-- The first argument has the faults of the builds before this one. All of them are in same_as pieces.
def nextOf : List HeaderPlace -> IssueResult -> Next := fun (_ : List HeaderPlace) (r : IssueResult) => decided r
```
R9. `lawNext : Path (List Next)`, cases (found, result) = next. With noPlaces: compiles = decided compiles; headerFault sameFaults = again sameFaults; a same_as place plus inImports = decided, same fault; one neverPanics place = decided, same fault; headerFault noPlaces = decided, same; tooLong = decided tooLong. With sameFaults: compiles = decided (compilesWithout (names ["a::f"])); same_as of g = again (sameFaults, then g); never_panics and same_as of g = decided headerFault (sameFaults, then both of g); diskFull = decided diskFull; crateFault = decided, same.

### I: the implementations
I1 formsOf: `fun (x : LeftOut) (f : FnPath) => boolIf (isLeftOut x f) (forms [neverPanics]) (forms [neverPanics, sameAsItself])`
I2 saysDisk: `fun (t : CompilerText) => boolNot (isZero (listLen (bind diskWords (fun (w : Text) => option (names []) (fun (_ : Nat) => names [w]) (textFind w t)))))`
I3 crateOfLine: keep only the build script arm, else `(names [])`; delete `ownCrate`; the comment must say that `could not compile NAME` gives no cause.
I4 plainCommand: `bind (buildCommand root n) (fun (w : Text) => boolIf (textEq w "/Users/oobi/.cargo/bin/cargocho") (names ["/Users/oobi/.cargo/bin/cargo"]) (boolIf (textEq w "--") (names []) (names [w])))`
I5 fromError: `boolIf (isZero (listLen (afterFirst (textSplit "\nerror" "\n{t}")))) t "error{textJoin "\nerror" (afterFirst (textSplit "\nerror" "\n{t}"))}"`
I6 noCause: `fun (r : IssueResult) => boolAnd (textEq (labelOf r) "UNKNOWN") (startsWith ": exit " (detailOf r))`
I7 resultWith: `boolIf (saysDisk f) diskFull (boolIf (noCause (resultOf x h b)) (resultOf x h (built (first b) "{second b}{f}")) (THE OLD BODY))`
I8 withRoom: `boolIf (textEq (labelOf r) "COMPILES") r (either (fun (_ : Unit) => r) (fun (_ : Unit) => diskFull) room)`; leftOutOf: `distinctTexts (bind ps sameEntry)`
I9 nextOf: `boolIf (onlySame (faultPlaces r)) (again (listAppend found (faultPlaces r))) (boolIf (isZero (listLen found)) (decided r) (boolIf (textEq (labelOf r) "COMPILES") (decided (compilesWithout (leftOutOf found))) (boolIf (textEq (labelOf r) "HEADER FAULT") (decided (headerFault (distinctPlaces (listAppend found (faultPlaces r))))) (decided r))))`

### C: s5-compile.lang
C1. Imports. Rules: remove Locator, fullCommand; add LeftOut, nothingLeftOut, HeaderPlace, noPlaces, headerFault, Question, questionCommand, questionText, fromError, withRoom, leftOutOf, nextOf. s5-fetch-rules: add isZero. s3-adapter: add FnEntry.
C2. showStep: `programFor nothingLeftOut (headerOf j)`. `prepared`: take out the write of compile.rs (attempt does it).
C3. `Past := Prod (List HeaderPlace) (Prod Text Text)`: faults found, text for the file (oldest build first), lines for the screen (newest build first); `past`, `noPast`, `foundOf`, `bodyOf`, `shownOf`, `leftOf p := leftOutOf (foundOf p)`. `ended s j k r p` takes a Past: file gets `bodyOf p`, `errorPart r (shownOf p)` goes to the screen.
C4. `SecondLook := Prod Text FullText` (title, text). `asked s j x b k`: none = `k (pair "" "")`; a question q = `runBuild askLimits (questionCommand ROOT NAME q)`, then `k (pair "\n{questionText q}: {endingText (first e)}\n" (second e))`. `withBuild p b f`: body + `{second b}{first f}{second f}`; screen `{second b}{first f}{fromError (second f)}\n` + the older lines.
C5. `Attempt := Past -> Step`. `judged s j k rest p b`: asked, then `scriptBind Room Outcome (diskNow (placeOf s))`, then `either` on `nextOf (foundOf p) (withRoom room (resultWith (leftOf p) (headerOf j) (second f) b))`: result = ended; places = rest, with the title `\n\nbuild without the same_as pieces of NAMES\n` in the body.
C6. `attempt s j k rest p`: write src/bin/compile.rs with `programFor (leftOf p) (headerOf j)`, runBuild (buildLimits s for the first build, askLimits if `foundOf p` is not empty), judged; a failed write = judged with `built notPrepared ""`.
C7. `attempts`: fold over the entries of the header (FnEntry), base `attempt s j k outOfAttempts`; `outOfAttempts p` = ended with `headerFault (foundOf p)`, never COMPILES. buildOne: `prepared s j (attempts s j k noPast) (judged ... noPast (built notPrepared ""))`.

### T: s5-compile-test.lang. All 19 issues get a crate; only 7 has no Cargo.lock.
T1. `plain` library = goodLibrary + `pub struct Plain(pub u8);` + `pub fn plain(n: u8) -> Plain`. 14: goodEntry and entry plain `|n: u8| made_up::plain(n)`, input 1. 15: also entry borrow `|n: u8| { let v = vec![n]; let w = v; v.len() + w.len() }`, input 1. 16: 14 plus entry length `|v: Vec<u8>| v.len()`, input `text`, block `let start = 2_u8; let text = vec![start];`.
T2. 17: parent depends on `../killer`, a proc-macro crate with `std::process::abort()`, used as `killer::stop!();`. 18: goodLibrary + `#[link(name = "no_such_library")] extern "C" {}`. 19: build script that prints `No space left on device (os error 28)` to stderr, exit 1. 19 must stay last: after one DISK nothing more is built.
T3. Wanted: `own-crate-14: COMPILES WITHOUT same_as: plain`; `own-crate-15: HEADER FAULT: plain input 1 (same_as); borrow input 1 (never_panics); borrow input 1 (same_as)`; `own-crate-16: COMPILES WITHOUT same_as: plain length`; 17 and 18 `UNKNOWN: exit 101`; `own-crate-19: DISK`. Printed lines and DIR.txt of 17 must have `(signal: 6, SIGABRT`, of 18 the text of the linker (see the real count first).
T4. Tally: `COMPILES 3, COMPILES WITHOUT same_as 2, HEADER FAULT 7, CRATE FAULT 1, NOT FETCHED 1, TIME 0, MEMORY 1, DISK 1, UNKNOWN 3`.
T5. crateNumbers 1 to 19; Cargo.lock count 12 becomes 18; look: 18 fetched, 1 NOT FETCHED.
T6. The room after a build has only a law (lawWithRoom): a test would need a file of many MB.

### For the main session
- The budget of the hook gives a builder about 4 messages. A, B, C and E can fit in round 3 and 4 with the text above; D probably does not fit in the 5 rounds.
- D stays a question for the USER: no way was proved. See D below: a 2 GB wrapper for rustc does not limit the linker or build scripts.

## SECOND WORKFLOW, round 1 of 5 (history). The design of A, B and C below is replaced by the text above; D is still the design.
The hook `[sub-budget]` stopped this round after 4 messages, at 143119 tokens of context. All of it went into reading. The three `.lang` files are the files of the first workflow. No check and no test ran in this round. The points A, B, C, D and E are all open.

### How to stay below the budget
- The hook gives a warning at about 100000 tokens and refuses at about 143000. Read only what the part of the round needs.
- `Read` gives at most 6000 characters for one call. Windows of s5-compile-rules.lang: 53+52, 105+45, 150+50, 200+55, 255+36, 291+32. Windows of s5-compile.lang: 1+46, 47+32, 79+7. Put all windows in one message.
- Not necessary again: SKILL.md, s3-run.lang, s4-watch-rules.lang, evidence/s2/ab-rate/*.txt. What they give for this task is below.
- One Bash call for each turn (hook). For other commands: `/private/tmp/claude-501/s/293635483594/scratchpad/s5c2/probe.lang`, entry main. The arguments are commands, with `::` between two commands.
- `mcp__langc__run` stops at 120 s if `timeout_seconds` is not given. The test suite needs more.
- Proposed parts: round 2 = A and B, round 3 = C and E, round 4 = D, round 5 = full test run, `look`, hand-off.

### Seen in this round (probe.lang, in the sandbox of mcp__langc__run)
- `/bin/ps -axo pid=,ppid=,pgid=,rss=,comm=` and `/usr/bin/top -l 1 ...`: both "cannot start". `ls -l` shows that both are setuid root; that this is the cause is probable, not proved. So a watcher that adds the memory of the process group with ps or top does NOT work in this sandbox.
- A search in the errand-lang docs and README for a parallel or background start of a process found only `procRun` and `procPipe`. `sleepBounded` is there. So a watcher also needs a second process.
- `cargocho build --help` has only `--warn` and `--full FILE:LINE`. It has no option for JSON or for the raw text.
- `rustup which rustc`: /Users/oobi/.rustup/toolchains/nightly-aarch64-apple-darwin/bin/rustc
- Free disk: 32703196 KiB. The floor is 31764480 KiB (30 GiB plus 300 MiB). W/out/s5-test does not exist.
- The last probe command (`errgrep -l RUSTC_WRAPPER` on all of W) was stopped at 120 s without a result. That errgrep process was possibly not stopped. Search only named files.

### Design for A to E. Not checked and not tested.
A. New type `Part` (sum of two: all forms, only never_panics). `piecesOf`, `programFor`, `linePlaces`, `placeOfLine`, `ownPlaces`, `usedPlaces`, `resultOf` and `resultWith` get it as first argument, because the line numbers are different in the smaller program. New arm of `IssueResult`: compiles without same_as, with a `List FnPath`; label `COMPILES WITHOUT same_as`; add it to `labelOf`, `detailOf`, `tallyText`. `labelOf` stays different from `COMPILES`, so `runEnd` gives exit 1.
   Decide after `resultWith`, not after the first build, so that a macro error counts too. If each place is an `inEntry` with the form same_as: write the smaller program, build again. Second build good: the new result. Second build with a fault: HEADER FAULT with the places of both builds. Another end of the second build (TIME, MEMORY, DISK, UNKNOWN): that result.
   Tests: one crate with a result type without PartialEq (new result); one with that entry and a second entry `|n: u8| { let v = vec![n]; let w = v; v.len() + w.len() }`, which is a borrow error (E0382) that must be reported for never_panics. The present lines of crates 2, 3 and 12 have never_panics places, so they must not change.
B. Pure rule: the text has `No space left on device` or `os error 28`, or the room after a failed build is too little: `diskFull`. The text rule must come before `ownPlaces` and `otherPlaces` in `failedBuild`. `diskNow` of s5-cargo-fetch.lang reads the room. `crateOfLine` must not give a fault for `could not compile` alone: change that sample in `sampleBuilds` from CRATE FAULT to UNKNOWN (point B asks for it, so it is no weaker law). Test without a full disk: a parent build script that prints `No space left on device (os error 28)` and has exit 1. For the room after a build, only a law is possible.
C. If a failed build has no `E` line: one more build with `/Users/oobi/.cargo/bin/cargo`, `build`, and the same words without the `--` after `build`. Its stderr goes to DIR.txt, to the first 20 lines, and to the rules for DISK, MEMORY and the cause.
D. Only the wrapper is left as a way. W/s4-rustc-limit.lang has the limits 4096, 400 and 64, and no 2048. It is not a file of this task, so write an own entry in s5-compile.lang: `/usr/sbin/taskpolicy -m 2048 RUSTC ARGS`, with `passedOf` imported from s4-rustc-limit.lang. Compile it with `langc build PROG NAME -o OUT` from an Errand script, below BASE/out/s5-compile.
   Replace the word `RUSTC_WRAPPER=` of `inCargo` in `buildCommand`, `fullCommand` and the build of C. Set RUSTC to the path above, as evidence/s2/ab-rate/wrapper-real-rustc.txt says; lines 92 to 160 of evidence/s2/ab-rate/law-first/connect-red-none.lang have the wiring of S4 (not read).
   When the limit stops rustc, the wrapper gives exit 137 and the line `rustc-limit: rustc was stopped (signal: 9)`. `killText` is `(signal: 9, SIGKILL`, so it does NOT match: add the new text. That cargocho shows this line was never seen.
   NOT limited by the wrapper: the linker (a child of rustc), build scripts, cargo and cargocho, because `taskpolicy -m` does not reach a child (limit.txt, step d). So the wrapper alone is not a hard limit of 4 GB for the full build. The main session must tell the USER this.
   Proof: first a small limit of 400 with a small constant. Then 2048 with `const BIG: [u8; 2_469_606_195] = [1; 2_469_606_195]; const _: u8 = BIG[0];` in the parent crate. A constant that is only evaluated is probably not written to a file; look at the size of `target` in the small case first.
E. Compiler killed by a signal: a made-up proc macro crate that calls `std::process::abort()`. Wanted: UNKNOWN with the signal in the text (signal 9 stays MEMORY). Linker failure: `#[link(name = "no_such_library")] extern "C" {}` in the parent crate. Wanted: UNKNOWN for `law_tests`, with the text of the linker.

## State at the end of the first workflow
- The final text of the three files has check exit 0: `W/s5-compile-rules.lang`, `W/s5-compile.lang`, `W/s5-compile-test.lang`. The JSON of the check says `"laws":0`, so that count proves nothing; the red runs do.
- Tests, final text, new ROOT compile-test-r5-2: exit 0, 46 pass, 0 FAIL.
- `look` on W, final text: exit 0, 19 lines, all NOT FETCHED. SHA256 of W/headers/s2-test.json: 68e8189107c0fee7ffe58674eaffd6999ca58b5c5ac973568f6f9cd459813304
- Red runs: round 3, 18 of 18 stubs refused. Round 5, 9 of 9 stubs of the functions of sections 9 and 10 refused at their laws (red4.lang; these laws were written after the implementation in round 4). Section 11: `lawInGroup` and `lawEndOf` were refused with their stubs first, then implemented. `lawPieces` was not seen refused by itself, because `lawNeutral` came first. `lawSameHeader` is a tie to s3-run.lang and has no stub.
- `one` and `all` were not started on W. No real crate was built. No stub is left.

## The five faults of the checker
1. Old file in out/s5-compile: repaired. Each result writes DIR.txt, also NOT FETCHED and DISK, with the line `header file SHA256 ...`. Tested: a good build, then a changed header file, then DISK; the file says DISK and the new digest.
2. The file did not name an entry without an input: repaired. The printed line and the first line of the file are the same text. Tested.
3. TIME and the child processes: the fault was real. The first test run of round 5 (procRun alone) had 45 pass, 1 FAIL: the build script of crate 13 went on after the TIME and wrote its last file. Repair: the build starts with `/opt/homebrew/bin/timeout 900`, which puts it in its own process group and stops the whole group at the limit, with exit 124 = TIME. The same test then passed.
4. An error in a macro of another crate: the fault was real by reading, and is repaired. After a fault with an error line of another crate, a second build with `cargocho build --full PATH:LINE` gives the line that uses the macro. Tested: crate 12 is HEADER FAULT with the entry and the input, and crate 6 with `deny(warnings)` stays CRATE FAULT.
5. Output cap: by reading only, cargocho (diagnostic.rs, report.rs) has no limit on the number of errors. This script has 400000 bytes for stdout and 100000 for stderr. More gives UNKNOWN: output over the cap, never COMPILES.

## What the user of the results must know
- COMPILES does not cover a closure without an input, because the adapter writes no case for it. The result line then names the entries. On W: hyperium-http-785 has 3 entries and NO input at all (try_reserve, checked_add, checked_next_power_of_two), so only its imports and cases are built. Hexagon-croner-rust-72 has no input for alternative_weekdays.
- A HEADER FAULT with only `(same_as)` means that the result type has no PartialEq or no Debug. The closure itself can be good: never_panics, and also returns or fails, can still work. Not measured, but probable from the text: mitsuhiko-minijinja-1040, entry Environment::new.
- A line end in `cases` breaks the program: `programOfRow` of s3-run.lang puts line ends back only in the imports, so rustc gets the text `@n@`. This script does the same on purpose. A jq probe found no line end, tab or row separator in the cases, names, closures and inputs of the 19 headers (the probe had no positive control). If a header is repaired, write each text of `cases` on one line.
- Two entries with the same last segment are one name for the adapter. `look` names them for jiff-797, image-2918, rust-decimal-903, petgraph-974, html5ever-763, deku-603, statrs-463. This script builds each entry alone, so it does not test which one the adapter selects.

## Memory limit: THERE IS NONE
s3-run.lang has only `-j 2`. `taskpolicy -m` does not help: W/evidence/s2/ab-rate/limit.txt step (d) shows that the limit does not reach a child process. So s5-compile.lang sets no limit, and the 4 GB of the task are NOT enforced. MEMORY is given only for signal 9, or for `(signal: 9, SIGKILL` in the text.

## Decisions
- The build command is the one of `evaluate` in s3-run.lang (`oneHarness` does not build). Differences: `/opt/homebrew/bin/timeout SECONDS` in front, directory harness-compile, program name `compile`, 900 s in place of 220 s.
- The second build for a macro error has its own limit of 300 s, so a crate with a fault can take more than the 900 s of the task. If the second build does not end, the result of the first build stays, and the text says how the second build ended.
- cargocho shortens the compiler output, so W/out/s5-compile/DIR.txt has all that cargocho printed, not the raw text of rustc.
- Covered, for each entry and input: never_panics, and same_as of the entry with itself (PartialEq, Debug, input used two times).
- Not covered: returns and fails (they need a call text of the model); same_as and round_trip between two entries (the model selects the pair); PartialEq and Debug on an input, which round_trip needs.
- The header is built by a copy of the text in `programOfRow`, which has no function for it. `lawSameHeader` ties the copy to the source.
- A header without inputs gets one neutral piece, so that its imports and cases are built.
- After one DISK, all issues that are left get DISK, and nothing more is built. The tally always has 19.
- BASE replaces W for the tests: BASE/headers/s2-test.json, BASE/crates, BASE/out/s5-compile, BASE/out/s5-test (the refusal). `manifestText` always points to W/harness/issue_harness. `oneAtShort` has 12 s in place of 900 s, only for the tests.

## Open, not tested
- Which file makes the program of a test law in the S5 run. s5-run.lang has no `programOf`. s4-watch-rules.lang names `programOf` or `entriesFrom`.
- The text for ``error: could not compile `NAME` `` without an `E` line. The law has a guessed text.
- The build has its own process group. If a job of `all` is stopped from outside, its last build can go on, at the most to its limit of 900 s. The same is possible after an output over the cap. Look for a cargo process before a new start.
- A process that ignores SIGTERM or makes its own process group is not stopped by `timeout`. The test has a build script that does neither.
- The made-up Cargo.lock files have only `version = 3`. No test has a real lock file with downloaded crates.

## Tests
`mcp__langc__run` with program W/s5-compile-test.lang, entry main, args [ROOT]. ROOT must be a new path in the temporary directory. 19 made-up issues, 13 with a small crate. The test directories compile-test-* are in /private/tmp/claude-501/s/293635483594/scratchpad.

## Next steps (main session)
1. The free disk was 29.9 to 30.0 GiB in this round, and the disk hook (30 GiB) refused some calls. Free some disk before the download and the builds.
2. After the download: `mcp__langc__run` with program W/s5-compile.lang, entry `all`, `background` true. The limits for one crate are 900 s, 300 s for a second build and 300 s for the delete, so 19 crates can need 28500 s: set `timeout_seconds` to 30000.
3. Decide before the freeze: the headers without inputs (http-785, croner-rust-72), and each fault with only `(same_as)`.

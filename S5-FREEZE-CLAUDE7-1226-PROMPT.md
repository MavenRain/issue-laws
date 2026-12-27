# S5: compile and freeze the 19 headers, then the 24 runs (hand-off, 2026-12-26)

W = /Users/oobi/Documents/issue-laws-work. This file continues S5-RUNS-CLAUDE7-1225-PROMPT.md. All limits of that file stay in force. The usual form of the request is o[x]: do the work, stage named files, no commit, no push.

## START HERE (REPLACED on 12-26 by S5-REPAIR-CLAUDE7-1226-PROMPT.md: read that file first)

If this section and an older part of this file do not agree, this section is right.

- The compile script (`s5-compile.lang`, `s5-compile-rules.lang`, `s5-compile-test.lang`) is written and staged. Its last change was at 10:55:51. Two full runs of `main` on that text gave exit 0, 111 pass, 0 FAIL. NO checker gave PASS, so it is NOT cleared for the 19 real headers. No real header was compiled.
- The fourth workflow ended. No job or workflow of that session is at work. Do not start a workflow of `flows/s5-headers/` again.
- Disk: 33823644 KiB (32.3 GiB) free after the USER ran diskfree. The disk hook stops commands below 30 GiB, and the script stops below 30.3 GiB. In the last session the free space fell from 33.7 to 29.0 GiB in about 90 minutes, and the cause is not known. Measure it before each long step. If the hook stops a command, stop and tell the USER.

Do these steps in this sequence:

1. Read "Next steps" in the first section, and the section of round 7, of `flows/s5-headers/HANDOFF-compile.md`. SCRATCH there is /private/tmp/claude-501/s/293635483594/scratchpad. It can be deleted by the system, so copies of its three tools are in `flows/s5-headers/tools/`.
2. The time-out question: does a rustc go on after its limit? `mcp__langc__check` on `tools/s5e8-slow.lang` (it was never checked or run), then run it. Step 4 of that "Next steps" list says what each result means.
3. Write a test with one large made-up header (8 functions, 3 inputs each) for `oneAt`. One langc process has a fixed limit of 2 GiB. If it gives RUN_OOM, one child for each issue is not enough.
4. Compare `show DIR` with the text of `s3-adapter.lang` for croner#72, http#785, html5ever#763, image#2918, petgraph#974 and statrs#463.
5. If a script file changed, run `main` again with a new ROOT, in the background. 0 FAIL is necessary.
6. New checkers, read-only. The step hook stopped each earlier checker before it was done (one after 6 calls), so give each checker one question and the saved test output, and do not let a checker start `main`. All must say PASS. An incomplete checker is not a PASS.
7. Then step 2 of "Next work" from "After both checkers say PASS", and steps 3 to 6 there. Do not change `headers/s2-test.json` while `all` is at work.
8. Before the measurement, compare the SHA-256 of `harness-parent/Cargo.lock` and `harness-compile/Cargo.lock`: `oneHarness` (`s3-run.lang:36`) can make a lock again.

Tell the USER before the freeze: http#785 has 3 entries and no input, and croner#72 has no input for `alternative_weekdays`. If `all` stops without a result for a crate, RUNNING and one `target` stay, and the text of the script says what to look for. Its pgrep line works only in a normal terminal, not in the sandbox.

## State

- `headers/s2-test.json` is MERGED: one list, 19 objects, and the ids are equal to the selection (role test, law true, without minijinja#992). SHA256 68e8189107c0fee7ffe58674eaffd6999ca58b5c5ac973568f6f9cd459813304.
- NOT FROZEN: `evidence/s2/test/HEADERS.sha256` does not exist, so `runs` refuses to start.
- No real header was compiled. All header checks were by reading. No model run. The parent crates are downloaded: `s5-compile.lang look` says "fetched" for all 19.
- With the merged file, `s5-run.lang check` gave exit 0: 82 frozen files, 89 runner files, the model, the program and 24 texts are as frozen. This is the full hash check that HANDOFF-merge.md asks for.
- `s5-cargo-fetch.lang dry` gave exit 0 with the merged file: 19 issues, no network, nothing written.
- Merge script `s5-headers.lang` (entries `check`, `merge`, `freeze`): 74 tests pass, the checker said PASS. `freeze` ran only on made-up data. Known small faults: `partFaults` in `s5-headers-rules.lang:149-151` accepts some paths with `fix` in `imports` (the checker found no such text in the real parts); the mutant checks are incomplete.
- `s5-cargo-fetch.lang`: 15 offline tests pass. Known small fault: `s5-cargo-fetch-rules.lang:37` accepts a file with two lists that add up to 19. The merge writes one list.

## Header checks, by reading

- Each header had one author and one checker. Then the main session applied one set of rules (HANDOFF-reconcile.md section 2, all rows but `get_pixel`, which has no effect on a check).
- A verifier found 2 faults, both corrected: an input that panics is counted against the wrong function (croner#72 `to_string` and `find_next_occurrence`; roaring#359 `len`).
- A second verifier: PASS. All names are in schema.json; chrono 0.4.42 without default features has what croner needs; rustc is 1.96.0-nightly (LazyCell needs 1.80). deku: `bits` turns on `alloc`.
- The adapter selects an entry by the last segment of its name. 8 pairs share a segment. 7 pairs call the same function with the same inputs. html5ever#763 has `RcDom::default` and `Default::default` (ParseOpts): one more check that cannot change a result.
- Not checked: panics inside comrak, minijinja, ndarray, url and palette.
- RISK: http#785 has `deny(warnings)` at parent src/lib.rs:156. A new lint of the nightly compiler can stop its build, and all its laws are then lost. Only a compile shows this.

## Found on 12-26: wrong parent revisions

The selection takes the parent of the last commit of a PR. That is wrong for a PR that landed as two or more rebased commits.

- statrs-dev/statrs#463 (PR 470): the recorded parent 85118cc is the correction itself, and the recorded fix 55dfea2 has only formatting. The right parent is 0fb4cac717233ca9c8e4352477bed566dacb7b26. A correct law holds on the recorded parent, so the issue cannot count as "useful".
- smol-rs/fastrand#124 (PR 125): the same error. The right parent is 1fd5bbb300d43e2f15dd0173f776f1a785a42667. It has no law, so it has no header and no part in "useful".
- 21 of the 24 test issues are right. minijinja#992 cannot be checked (404). The SHAs were read from GitHub through a page-reading model.
- Not known: if the expected answers of these two issues came from the recorded change, they came from a part of the change. This session did not open the expected file. Put this in the limits of the report.

## Decisions of the USER on 12-26, before any model run on the test issues

1. "Yes, leave statrs-dev/statrs#463 out": it does not count in "useful". "useful" is on 18 issues, and the report gives the reason (the recorded parent already has the correction). No frozen file changes. Its header stays in `headers/s2-test.json` (19 objects), and its run and its part in precision and recall stay.
2. "Let's do option 1": compile the headers on the parent sources before the freeze.

## Next work

1. DONE on 12-26: the USER downloaded the crates for the parent (19 of 19 by `look`). Do not start `fetch fix` before the freeze: it needs the fix archives, and they stay packed until then.
2. The compile check: `s5-compile.lang` (requirement in `flows/s5-headers/compile-build.txt`, state in `flows/s5-headers/HANDOFF-compile.md`). Three workflows ran (wf_71e5c37b-7eb, wf_6ef6abbf-5c2, wf_db1ec54f-6ed). After the third one: check exit 0 on the three files, 80 tests pass and 0 FAIL in two runs, the 2 GiB limit and the way around sccache are proved on made-up crates. This text is STAGED. But BOTH checkers said FAULTS, so it is NOT READY. Do not start `one` or `all` on W before both say PASS.
   A FOURTH workflow (run wf_c1c5d990-252, `flows/s5-headers/s5-compile-finish-flow.lang`, prompt `compile-finish.txt`, at most 8 rounds) repaired the faults of step c on 12-26 and ENDED without a PASS. Its record: `journal.jsonl` in /Users/oobi/.claude/projects/-Users-oobi-Documents-claude7/dec2fb26-73e5-464e-9e09-2c1a929ebeff/subagents/workflows/wf_c1c5d990-252. What is left is in START HERE. History and decisions:
   a. Read only the first section of `flows/s5-headers/HANDOFF-compile.md`.
   b. Memory limit, USER decision on 12-26: "I accept a limit of 2 GiB per rustc process, two at a time". This is for the compile check of the 19 crates only. The design is a compiled wrapper that limits each rustc to 2048 MiB. The linker, build scripts, cargo and cargocho have no limit, and the USER was told so. The builder reports the proof on made-up crates: a 200 MiB constant gives COMPILES, a 2.3 GiB constant gives MEMORY, and sccache (`rustc-wrapper` in ~/.cargo/config.toml) is not started when our wrapper is set.
   c. REPAIRED by the fourth workflow: parts 1 and 2 of `flows/s5-headers/compile-finish.txt`: empty stdin in the wrapper, signal 9 of another process, disk before each build, a left rustc after a stop, and the pairs that the adapter makes and this script does not (croner#72, html5ever#763, `round_trip`).
      Fourth workflow, rounds 5 and 6, on 12-26: three full runs of `main` failed, because `all` ended with exit 125 after own-crate-14. Cause, from stderr by the builder: `langc: RUN_OOM: allAt: the arena limit is reached`. One langc process did all issues. The number in `entryOf` does not change this limit. Repair: `all` starts one child process for each issue (entry `issueAt`). The run after the repair: exit 0, 102 pass, 0 FAIL (/private/tmp/claude-501/s/293635483594/scratchpad/s5c9-root1.out.txt). Round 7, after the checkers: checker 1 gave FAULTS with two real faults, both repaired. (1) `all` could mix two texts of `headers/s2-test.json`: now each child gets the SHA-256 and refuses another file. (2) The pgrep line in the REFUSED text did not find a child that stayed: now it has `s5-compile.lang` (pgrep itself was not seen, the sandbox refuses it). Checker 2 gave FAULTS because it was INCOMPLETE (sub-budget hook), with no confirmed fault. The run of `main` on the repaired text: exit 0, 111 pass, 0 FAIL (/private/tmp/claude-501/s/293635483594/scratchpad/s5d1-root2.out.txt). It has the tests of `issueAt` without RUNNING and of a child without a result.
      THE FOURTH WORKFLOW ENDED WITHOUT A PASS (round 8 of 8, 12-26). Do not start it again: use new checkers with small scopes. The disk hook stopped it at 29.0 GiB free (floor 30 GiB). The three script files did not change after the run with 111 pass. Checker 1 on the repaired text: no proven fault, INCOMPLETE (sub-budget hook). Checker 2: nothing ran (disk hook). The full test run of checker 1 (job-d89568e0-11, ROOT /private/tmp/claude-501/s/293635483594/scratchpad/s5v-safe-root1) ended with exit 0, 111 pass, 0 FAIL: the second full green run on the repaired text.   d. ANSWERED on 12-26 by reading `s4-rate.lang`: the "useful" measure of the earlier arms builds with `programOf` and `checksOfClaim` of `s3-adapter.lang` and `evaluate` of `s3-run.lang` (`s4-rate.lang:8,9,31,32`). `s5-run.lang` has no such build. So the adapter is the right text to compare the compile check with, on the condition that the S5 entry of step 5 uses the same three functions.
   MEMORY for a crate does not show that its header is bad: the adapter has no such limit.
   Disk: 33.7 GiB free at the start of the fourth workflow. The compile script stops below 30.3 GiB, and the disk hook stops commands below 30 GiB. After both checkers say PASS: `look`, and `all` in the background with mcp__langc__run (`timeout_seconds` 30000): build only, offline, `-j 2`, one crate at a time, the memory limit of step b. It must not show anybody a model output, a fix or an expected law. Repair the parts, not the merged file, then `check` and `merge` again, and `one DIR` for each repaired issue. Give each repair a second look.
3. `mcp__langc__run` on `s5-headers.lang`, entry `freeze`, one time. Then `s5-run.lang check` again. Stage `evidence/s2/test/HEADERS.sha256`.
4. The USER starts the runs in a normal terminal window, at a load below 10.00 (it was 99 on 12-26):
   `/Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s5-run.lang runs`
   Exit 3 = start again later. Exit 1 = stop and look.
5. After the runs: `s5-run.lang` entry `laws`, then step 5 of S2-PROMPT.md. "useful" needs an entry that reads `headers/s2-test.json` and leaves out statrs-dev/statrs#463 by its id (18 issues): `s4-rate.lang:51` has the path of the dev headers. The entry is not written yet. It must use `programOf`, `checksOfClaim` and `evaluate` without a change (step 2d).
6. Limits for the report: those of FREEZE.md; the wrong parents; `returns` and `fails` use the call text of the claim and not the closure; http#785 gives no value for `try_reserve`, so it has no check; the authors saw the issue text and the frozen candidate names, not only the parent source.

## Stage (named files only, never `git add -A`, never `out/` or `crates/`)

Staged on 12-26: headers/s2-test.json, s5-headers*.lang, s5-cargo-fetch*.lang, s5-compile*.lang (111 tests pass, no checker PASS), the files of flows/s5-headers/, flows/s5-headers/parts/ and flows/s5-headers/tools/, this file. No ctxcat review. The USER commits. After the freeze: evidence/s2/test/HEADERS.sha256.

Many older files of W are not in git, for example `s3-adapter.lang`, `s3-run.lang` and most `s4-*.lang`. This session did not stage them. Ask the USER.

## Rules for each agent prompt

langc only through mcp__langc__check and mcp__langc__run. Bash may start only errgrep, one call, no chain, pipe or prefix. New scripts in errand-lang only, laws first, precise types, never weaken a law. Workflow scripts through errand-workflow. "(7 findings max, 56 agents max)". Builders are stopped after about 12 messages with tool calls, or at about 130k context: give small parts and exact edits.

# S5: repair the memory use of the compile check, then compile and freeze (hand-off, 2026-12-26, session claude7)

W = /Users/oobi/Documents/issue-laws-work. This file replaces START HERE of S5-FREEZE-CLAUDE7-1226-PROMPT.md. The other sections of that file (State, Header checks, wrong parents, USER decisions, Next work, Stage, Rules) stay in force: read lines 26 to 86 of it. The usual form of the request is o[x]: do the work, stage named files, no commit, no push.

## State

- NOT FROZEN. No real header was compiled, no model run was made. SHA-256 of `headers/s2-test.json` is still 68e8189107c0fee7ffe58674eaffd6999ca58b5c5ac973568f6f9cd459813304.
- The three script files (`s5-compile.lang`, `s5-compile-rules.lang`, `s5-compile-test.lang`) did NOT change in this session.
- Workflow wf_fda3eee6-be5 (`flows/s5-check/s5-settle-flow.lang`) ended. Its results:
  - STEP 3 FOUND A REAL FAULT: one large header without a fault does not fit in one langc process. `oneAt` on 8 functions x 3 inputs gives `RUN_OOM`, exit 125, no result line. 5 x 1 (283 program lines), 3 x 3 and 4 x 2 fail too, 3 x 2 (218 lines) fits. Real headers have up to 234 cases (statrs#463), so `all` would stop at its first large issue. One child for each issue is not enough.
  - Likely cause, from reading only, NOT measured: `ownPlaces` in the rules file makes the places of all program lines again for each error line, and `resultOf` is repeated. Details and an unchecked repair: `flows/s5-check/HANDOFF-edit.md` section C.
  - STEP 2, time limit: NO FAULT by the report of the agent. 37 limited builds left no late.txt. Two controls (KILL, and plain cargo with `--foreground`) do leave a rustc, so the check can see one. The old control did not work because cargocho passes TERM on. A limit of procRun that ends before `timeout` leaves a rustc; the script reports that as `stray`. The control is not in the test file yet.
  - STEP 4, comparison of `show` with the adapter: SAME for the 6 issues. LIMIT: the langc tool cuts long output in its middle, so for croner, html5ever, image and statrs a large part was not read. There the verdict rests on the code (`show` calls `checksOfClaim` and `programOf` of the adapter) and on equal lengths.
- The editor of that workflow was stopped by the budget hook before its first edit (4 messages, 134,680 tokens). So give each agent named line windows only.
- Written and published, NOT started: `flows/s5-check/s5-repair-flow.js` (at most 8 small rounds and one reader) and `flows/s5-check/s5-verify-flow.js` (six checkers, one question each).
- Copies of the probe tools: `flows/s5-check/tools/`. The text of the two script files before the repair: `flows/s5-check/before/`.

## Do these steps in this sequence

1. Disk: `/bin/df -k` from an errand script (33.9 million KiB free at 12:05 on 12-26; the hook stops below 30 GiB, the script below 30.3 GiB). `mcp__langc__check` on the three script files: exit 0.
2. Start Workflow with scriptPath W/flows/s5-check/s5-repair-flow.js. It adds the tests first (red), then repairs, then one reader compares old and new results.
3. If 8 x 3 still does not fit: read the numbers in `flows/s5-check/HANDOFF-repair.md`. The next choice is a smaller unit for each child process, not a higher limit and not a smaller test.
4. `main` of the test file with a new root ROOT = SCRATCH/s6-root1, in the background: `flows/s5-headers/tools/s5c8-save.lang ROOT`. Read what name it gives the output: `flows/s5-check/verify-one.txt` names S/s6-root1.out.txt with S = the scratchpad of the session of 12-26. Correct S there first, and run `s5-verify-flow.lang` again to publish. 0 FAIL is necessary.
5. Start `s5-verify-flow.js`. All six must say PASS. INCOMPLETE is not a PASS: ask that one question again, smaller. A FAULT: red test, repair, `main` again, and ask again only the questions that the repair touches.
6. Changed laws and guards: `repair-mutate` as in CLAUDE.md, for the definitions of the repair that have a named law. Say what was skipped.
7. Then `look`, and `all` in the background (`timeout_seconds` 30000), and "Next work" 2 to 6 of the old file: repair parts, not the merged file; freeze one time; the USER starts the 24 runs.
8. Before the measurement, compare the SHA-256 of `harness-parent/Cargo.lock` and `harness-compile/Cargo.lock` for each crate.

Tell the USER before the freeze: http#785 has 3 entries and no input (its closures are never built), and croner#72 has no input for `alternative_weekdays`.

## Stage

Staged by this session: this file, the old prompt file, `flows/s5-check/` (flows, prompts, hand-offs, `tools/`, `before/`). No ctxcat review. The USER commits.

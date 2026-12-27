# issue-laws S5: the headers are frozen, the 24 runs are next (claude7, 2026-12-26)

This file replaces the state part of `S5-BLAME-CLAUDE7-1226-PROMPT.md`. In that file the line "QUESTION IN WORK" is old: the answer is below. Its rules and its `dropWords` part are still good.

W = /Users/oobi/Documents/issue-laws-work

## State

- Compile check of the 19 headers (`s5-compile.lang all`): COMPILES 14, COMPILES WITHOUT same_as 5, every other result 0. Exit 1, because it gives 0 only for 19 COMPILES. Logs: W/out/s5-compile/NAME.txt.
- The 5: jiff-797 (`Span::new`, `nanoseconds`), comrak-972 (`Options::default`), minijinja-1040 (`Environment::new`), petgraph-975 (`Graph::new_undirected`), html5ever-763 (`parse_document`, `one`). An agent read the closures and the types: each closure gives the result of the function as it is, and the type of the crate has no PartialEq, no Debug, or neither. So no header repair. Only a `same_as` law on such an entry is lost, because the adapter builds each law alone.
- In html5ever-763 the adapter matches the final path segment. Both `RcDom::default` and `Default::default` (for `ParseOpts`) match `default`, so the compiler lists `same_as default default` under `NOT USABLE AS A PAIR` on log line 4. Lines 27 to 36 show the trait errors. Include the pair notes along with the result lines when reporting `same_as` coverage. The freeze is unchanged.
- Not looked at: a PartialEq behind a feature that is off.
- Cargo.lock of harness-parent and harness-compile: the same bytes for 19 of 19. No RUNNING file and no `target` directory left. 39208980 KiB free on the disk after `all`.
- FROZEN: `s5-headers.lang check` no fault, then `freeze` one time. evidence/s2/test/HEADERS.sha256 has 68e8189107c0fee7ffe58674eaffd6999ca58b5c5ac973568f6f9cd459813304 for headers/s2-test.json. This is the file that `all` built.
- After the freeze, `s5-run.lang check` gave exit 0 (82 files of FROZEN.sha256, 89 files of RUNNER.sha256, model, program, 24 texts). Its output does not name HEADERS.sha256.
- No model run was started. Nothing is committed. No ctxcat review.

## Do not

- Do not freeze again. Do not change headers/s2-test.json or a file named in FROZEN.sha256 or RUNNER.sha256.
- Do not show anybody a model output, a fix or an expected law before the plan says so.
- No commit, no push. Stage named files only, never `out/` or `crates/`.

## Next

1. The USER starts the 24 runs in a normal terminal window, at a load below 10.00:
   `/Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s5-run.lang runs`
   Exit 3 = start again later. Exit 1 = stop and look.
2. STEP 0 of the next session: are the runs not started, at work, or ended, and with which exit? Compare `shasum -a 256` of headers/s2-test.json with HEADERS.sha256 (neither RUNNER.sha256 nor FROZEN.sha256 names HEADERS.sha256).
   - Not started: do steps 3 and 4, then ask the USER to start the runs.
   - At work: change nothing and start no build or test, because the load limit is 10.00. Stop there.
   - Ended with exit 0: do steps 3 and 4 if they are not done, then step 5.
   - Exit 1: look for the cause, and report it before any other step.
3. Repair `dropWords` (`s5-fetch-rules.lang:98`), law first. The text is in S5-BLAME-CLAUDE7-1226-PROMPT.md. It must be done before `fetch fix`. The file is not in RUNNER.sha256 or FROZEN.sha256, so the change is permitted.
4. Write the "useful" entry: points 5 and 6 of "Next work" in S5-FREEZE-CLAUDE7-1226-PROMPT.md (18 issues, without statrs-dev/statrs#463, a decision of the USER). `s4-rate.lang` is not in the two lists. Write and test it before anybody sees a result of the runs, so that the results cannot change the rule.
5. After the runs: `s5-run.lang` entry `laws`, then step 5 of S2-PROMPT.md.
6. Limits for the report, more than those of FREEZE.md: the entries without `same_as` (above); http#785 has 3 entries and no input; croner#72 has no input for `alternative_weekdays`; the points in S5-FREEZE point 6.

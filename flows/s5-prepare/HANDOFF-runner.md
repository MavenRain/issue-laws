# Hand-off: part "runner", third agent (2026-12-25)

W = /Users/oobi/Documents/issue-laws-work. Status: DONE. This text replaces the hand-off of the second agent. Its drafts are now the files below.
No model run, no build, no download, no `git add`. No test text was read or printed. W/expected/s2-expected.json was not opened.

## 1. Files

The repair part changed the runner after this hand-off (see HANDOFF-repair.md). This text has the corrected state.

- W/s5-run.lang and W/s5-run-rules.lang. Their hashes, and those of all their imports, are in W/evidence/s2/test/RUNNER.sha256.
- W/out/s5-prepared: the 24 requests, each with prompt.txt, schema.json, a3.json and SHA256.txt.
- W/out/s5-trial: directories of the tests without the model. They can be removed.
- W/out/s5-test and the headers do not exist.

## 2. What ran

| Step | Result |
|---|---|
| RED: 8 rules of s5-run-rules.lang, one stub at a time | exit 1, PATH_END and the name of the law, 8 of 8 |
| check of s5-run-rules.lang | exit 0 |
| RED: `lawIsVerdict` in s5-run.lang with a stub | exit 1, PATH_END |
| check of s5-run.lang | exit 0 |
| `check`, after the repair | exit 0: 82 files of FROZEN.sha256 and 88 files of RUNNER.sha256 have the frozen hashes, model, program and 24 texts as frozen |
| `prepare` | exit 0: 24 of 24 built, no failure, 158 s |
| `dry` | exit 0: 24 commands equal to the A3 command of ron-rs-ron-599, except the paths and `--no-escape` |
| `runs`, started only after a test that the headers do not exist | exit 1, "headers/s2-test.json is missing. No run was started." out/s5-test does not exist |
| `trial` (stand-in programs), after the repair | exit 0, 11 of 11 cases |
| `same` (6 development issues) | exit 0, request and filter results equal to the saved A3 files, 6 of 6, also after the last change |
| `laws` on a made-up time-out | exit 0, 0 laws, "(empty)", gate skipped |
| `laws` on a made-up empty claims list | exit 0, 0 laws, "(empty)" |
| `laws` on a made-up run with exit 1 | exit 1, FAULT |

The second `same` used the requests that the first one had made. The first one made them from nothing.
The last three tests are in /private/tmp/claude-501/s/159953758663/scratchpad/s5-empty.lang. They call `lawsAll` of the runner.

The only change to the drafts: `laws` now gives exit 1 if a gate result is not a verdict. The rule is `isVerdict`. No test showed that path with a real gate, only the law shows the rule.

## 3. Commands

- Runs, by the USER: `! /Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s5-run.lang runs`
- Exit 3: the load was 10.00 or more, start the same command again later. Exit 1: look at the last run or the message first.
- After the runs: mcp__langc__run on W/s5-run.lang, entry `laws`.

## 4. Before the first test run

1. Write W/headers/s2-test.json.
2. Save the output line of `/usr/bin/shasum -a 256 /Users/oobi/Documents/issue-laws-work/headers/s2-test.json` in W/evidence/s2/test/HEADERS.sha256, with the absolute path.
3. The runner is frozen: RUNNER.sha256 has the import closure of s5-run.lang (40 files), and SHA256.txt and status.txt of the 24 requests. `check`, `runs` and `laws` verify the two lists first, and FREEZE.md must have the hash of each list. If one of these files must change before the first run, start `freezeRunner` again and put the printed hash in the line "Hashes of the runner" of FREEZE.md.

## 5. Decisions and limits

- A time-out at 900 s or another failure stops the loop with exit 1. The next `runs` skips that directory and goes on. In the earlier arms a time-out did not stop the loop.
- After a run with an exit code that is not 0, `laws` reports FAULT for that issue and ends with exit 1. The other issues still get their results. A time-out is not a fault: it counts as 0 laws.
- If `runs` is stopped from outside during a run, the directory has no run.txt. The next `runs` stops with exit 1 before it makes a new directory. A second `runs` that starts during a run stops in the same way. A person must decide about that directory (HANDOFF-repair.md, section 5).
- `--no-escape` was not tried with the model.
- The laws use Bool and Text where the language compares texts. `lawIsVerdict` is over a product of Bool, because the rule gives Bool.

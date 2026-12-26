# Hand-off: part "repair", round 2 (2026-12-25)

W = /Users/oobi/Documents/issue-laws-work. S = /private/tmp/claude-501/s/159953758663/scratchpad.
The three faults are corrected and the runner is frozen. No model run, no build, no download, no `git add`. No test text was read or printed. W/expected/s2-expected.json was not opened.

## 1. The three faults were real

| Fault | Proof before the change |
|---|---|
| Files of the runner are not frozen | S/s5-open.lang `gap`, exit 0: 40 files in the import closure of s5-run.lang, 5 not in FROZEN.sha256: s5-run, s5-count, s5-freeze, s5-run-rules, s4-run-guards |
| `laws` does not check the hashes | `laws`, exit 1: only "a run is missing for ...", with no `verify` line before it |
| A directory with no run.txt is skipped | S/s5-open.lang `open`, exit 1: the old loop printed SKIPPED, started the next stand-in run and ended with exit 0. Wanted was 1 |
| The same fault, a part that round 1 did not correct: the open directory is of a LATER issue | `trial`, exit 1: the loop started a stand-in run for the first issue, and then stopped at the open directory of the second |

## 2. What changed

No file that FROZEN.sha256 names was changed. s5-freeze.lang and s5-count.lang were not changed.

- W/evidence/s2/test/RUNNER.sha256 is new: 88 files (40 of the import closure, and SHA256.txt and status.txt of 24 requests). Its SHA256 is 791465be2ef982cb5e11c442e15c705567c4d047f95e7004d86bb928632dcd5f. FREEZE.md has this hash.
- `freezeRunner` in s5-run.lang writes that list. It refuses when W/out/s5-test exists.
- `check`, `runs` and `laws` start with `checked`: it verifies the two lists, and FREEZE.md must have the hash of each.
- `laws` also compares each request with its SHA256.txt, as `runs` does.
- `runs` stops with exit 1 at a directory with no run.txt or an empty one (`startAct`, `lawStart`). Before it makes a new directory, it looks at the directories of all 24 issues (`noneBlocked`, `blocksRuns`, `lawBlocks`).
- run.txt is the last file that a run writes.
- HANDOFF-runner.md and FREEZE.md have the new state.

## 3. What ran

| Step | Result |
|---|---|
| RED of lawStart, lawRequestFiles, lawCovers (round 1) and lawBlocks (round 2) with stubs | exit 1, PATH_END, 4 of 4 |
| check of s5-run-rules.lang and of s5-run.lang | exit 0, exit 0 |
| `trial` | exit 0, 11 of 11 cases |
| `laws` with no RUNNER.sha256 | exit 1, "verify did not pass" |
| `check` when FREEZE.md does not have the hash of RUNNER.sha256 | exit 1, "FREEZE.md does not have the hash" |
| `laws` when the list has another hash for s5-count.lang, which looks like a changed file | exit 1, NOT EQUAL, no law was made |
| `freezeRunner`, two times | exit 0, exit 0, equal hashes |
| W/s5-run.lang `check` | exit 0, 82 and 88 files |
| W/s5-run.lang `dry` | exit 0, 24 commands |
| W/s5-freeze.lang `verify` | exit 0, 82 files |
| W/s5-fetch.lang `dry` | exit 0, 20 issues, 40 calls, no network |
| W/s5-run.lang `laws` after the freeze | exit 1, "a run is missing for ..." after two `verify` lines with exit 0 |
| W/s5-run.lang `same` | exit 0, 6 of 6 |
| `runs`, only through S/s5-refuse.lang | exit 1, "headers/s2-test.json is missing. No run was started." W/out/s5-test does not exist after it |

S/s5-finish.lang does the checks, the freeze, the line in FREEZE.md and the final checks in one start. Use it again if a runner file changes before the first run.
It ended with exit 1 only at its last step, because its command for s5-refuse.lang has no entry name (`main` is missing after the path). That step was then started directly and gave the row above. The script is not corrected: the budget hook refused the change.

## 4. repair-mutate

Not done: no mutant was checked. S/s5-mutate.lang ran it on `startAct`, `usedAct`, `blocksRuns`, `covers` and `requestFiles`, in a project with only a copy of s5-run-rules.lang. Each one gave exit 2: "cannot freeze Errand imports, check the project boundary and reachable target". That is not a pass.
The probable cause: the imports are absolute paths outside the project. A budget hook then refused the next change of the script.

Next: make the project from the import closure of s5-run-rules.lang (`closure` in s5-freeze.lang), all files in one directory, and change `import "W/` to `import "` in the copies. Then start the same five commands again. If a survivor needs a new case in a law, s5-run-rules.lang changes, so freeze the runner again.

## 5. For the USER, only if a run is interrupted

`runs` stops on an incomplete run directory. First check whether another process is still working on that issue. Leave the directory and every file in place. Do not rename or delete the directory, create a `run.txt`, or repeat the attempt. If the run was interrupted, report the issue and the saved evidence to the USER and wait for a decision. The protocol allows one attempt per test issue.

## 6. Limits

- Two `runs` at the same moment were not tested. There is no lock for the whole loop. Between the look at the directories and `/bin/mkdir` is a short time in which a second `runs` could start another issue.
- The runner verifies the full manifests at the start. For each new run it also checks the request records, the prepared inputs, and the copies of the prompt and schema in the run directory. `laws` checks the copies again before scoring.

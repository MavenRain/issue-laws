# issue-laws S2 step 4 part 3: after arm E, the next arm (written 2026-12-23)

`W` = `/Users/oobi/Documents/issue-laws-work`. Plan: `S4-PROMPT.md`, part 3 (suggested order E, C, B, D). Arm E is CLOSED: do not run it again.

## Limits (USER)
- NO training of any kind. Frozen models only. Do not edit `expected/s2-expected.json`. Do not commit or push.
- No model run on a test issue. No model run on a development issue before the USER gives the go for that arm.
- One model at a time, in the sandbox, `--device none`, start only with a 1-minute load below 4.00. No build and no check during a run.
- Third-party code: sandbox only, offline, cargocho `-j 2`, one crate at a time, 4 GB limit.
- Do not change the files of arm A and arm E (`out/s4-a*`, `out/s4-e`, `evidence/s2/arm-a`, `evidence/s2/arm-e`). New results go in new directories.
- New scripts in errand-lang only (`/Users/oobi/Documents/errand-lang/SKILL.md` first). Laws first, RED then GREEN. Do not weaken a law. Most precise types.
- Bash: only `langc run` or `errgrep`, no chain, no pipe. All commands of a step in one entry. Long entries in the background.
- Put these limits in each subagent prompt.

## Result of arm E (`evidence/s2/arm-e/MARKS.md`)
- 0 of 8 programs legal, recall 0 of 12 (arm A 2 of 12), precision: no legal law (arm A 2 of 8), useful: not applicable (arm A 0 of 8). n = 1 for each issue.
- Causes, tested on copies: 17 of 23 laws have a byte string that is not closed at its own end, 5 have no VALUE, 1 reached the token limit.
- Diagnostic, not a score: with correct text, 0 of 23 would clearly match, 6 are open, 17 would not match. 0 of 23 function names are right.
- It does not show that the model selects the wrong laws.

## STEP 0: a USER decision, before any work
In arm A, the model selected the right value and also `fails` for the same call in 3 of 6 issues (ron, image, geo), and the contradiction filter removed both
(`evidence/s2/arm-a/MARKS.md`). Arms C, B and D are "A + one change", so they get the same fault.
- (a) RECOMMENDED: correct the filter of arm A first. The raw model output of arm A is saved, so the new filter can be tested on it with no model run.
  Then arm C is compared with the corrected arm A. Cost: one more change on development issues, reported as "A2" next to A.
- (b) Arm C now, on arm A as it is. The comparison with the reported arm A numbers stays direct, but the filter can hide an improvement.
Ask also for the go for the model runs of arm C (one run for each issue), and which issues: the 6 new issues have a parent source on disk. The synthetic
issue has no repo, so arm C is the same as arm A there. bytesize#212 needs a download (a USER approval).

## STEP 1, only with (a): the filter
1. Read the filter in `issue-laws.lang` and the saved output in `out/s4-a/NAME` (ron) and `out/s4-a-run2/NAME` (image, geo). Confirm that the output before
   the filter is there. If it is not, stop and tell the USER.
2. Write the rule from the requirement, not from the 3 cases: which claim stays when `returns` and `fails` have the same call? State it as a law first.
   Work in a copy or a new file. `issue-laws.lang` stays the program of the reported arm A.
3. Run the new filter on the saved `model.json` of arm A for the 6 new issues (`out/s4-a`: ron, rust-decimal, quick-xml; `out/s4-a-run2`: image, wkt, geo), with the gate. Mark the laws with the frozen rule. Report A and A2, both.
   The rule was made on these issues, so A2 is a development number, not a result.

## STEP 2: arm C = A (or A2) + signatures and doc comments of the PARENT revision, never of the fix
1. The parent sources are in `{crates}/NAME/parent` (`crates` is defined in or imported by `s3-fetch.lang`), and the fix is next to them in `{crates}/NAME/fix`.
   Use the parent directory only, and state this as a law (pattern: `lawRole` in `s4-guard.lang`, which refuses each role that is not "development").
2. Extract the signatures and doc comments of the functions that the issue names. Fix the selection rule and its size limit before a run. Do not use similarity.
3. Prompt size: read the context limit from the saved run command of arm A (`run.txt`), do not assume it. Output limit as in arm A (900). Only the added text can be different from arm A: compare the prompts.
4. `prepare`: save the prompts and their SHA256 before the first run. Then `dry`, then the runs after the USER go. Patterns: `s4-e-run.lang`, `s4-e-patient.lang`.
5. Gate, marks, useful rate (`s4-rate.lang` pattern, new directory), cause of each failure, then the comparison with A (and A2) in counts.
   "With 8 issues, a difference is a reason for a test, not a result."

## STEP 3: state files
Memory topic `project-issue-laws.md` and its line in `MEMORY.md` (240 characters at most), "S2 progress" in `S2-PROMPT.md`, then the prompt for the next arm (B).

## Traps
- `successive-bash-guard`: after one `errgrep` call, a second `errgrep` in the same turn was refused, but `langc run` passed (2026-12-23). Do not use a call for `--help`.
- errand-lang: `state` is a reserved word. One process that checks 23 laws two times stops with RUN_OOM: start one child process for each item (`one` in `s4-e-causes.lang`).
- The evaluator stops with RUN_FUEL on a text of 30 dense code lines (12 passed). A signature list can reach this.
- A stub copy in `evidence/s2/red` needs absolute imports.
- Find the cause of a failure with a test before you record it. The first cause note of arm E was wrong for 2 laws and incomplete for the others.

## Tell the USER (still open)
- An earlier session printed one line of a test issue (servo-rust-url-1155, line 30, the root cause line). Only the example name was changed because of it.
- `HANDOFF.md` of S1 was overwritten by the builder agent of arm E. The older text is in `HANDOFF-S1-RECOVERED.md`. The USER decides if it goes back.
- Staged on 2026-12-23, not committed: only the files of the marks session (`stageFiles` in `s4-e-close.lang`). The other files
  of `W` (also the scripts that these files import) are untracked. An `index.lock` in `/Users/oobi/Documents/.git` blocked the first `git add`. It went away
  without an action of that session. If a lock blocks you, do not remove it without the USER.

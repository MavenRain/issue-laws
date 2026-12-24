# issue-laws S2 step 4: arm C, resume 1 of S4-C-PROMPT.md (written 2026-12-23)

Read `S4-C-PROMPT.md` first. Its limits stay in force, and they go in each subagent prompt. STEP 0 and STEP 1 are DONE. Start with STEP 2.

## Decisions of the USER (do not ask again)
- Filter: correct it first, name it "A2", a development number. Done.
- Arm C: go for one run each of ron, rust-decimal, quick-xml, image, wkt and geo, frozen qwen3:4b-instruct.
  Conditions: the laws are green, the prompts and their SHA256 are saved, `dry` passes, the 1-minute load is below 4.00.
- The go does not cover bytesize#212, the synthetic issue or a test issue.

## STEP 1 result (`evidence/s2/arm-a2/MARKS.md`)
| | arm A | A2 |
|---|---|---|
| precision | 2 of 8 | 4 of 11 |
| recall | 2 of 12 | 4 of 12 |
| useful | 0 of 8 | 2 of 11 |
| legal law files | 5 of 5 | 6 of 6 |

Files: `s4-a2.lang` (rule and laws), `s4-a2-run.lang` (replay of one issue), `s4-a2-gate.lang`, `s4-a2-fresh.lang`, `s4-a2-rate.lang`, `s4-a2-stage.lang`.
Do not run `s4-a2-gate.lang red` or `s4-a2-rate.lang rate` again: their records exist.

## NEXT: STEP 2, arm C
1. Read the context limit from the saved arm A `run.txt` (the source has 8192, output 900).
2. Law first: the source path is only `crates/NAME/parent`. The fix is next to it in `crates/NAME/fix`. Pattern: `s4-guard.lang`.
3. Fix the selection rule and its size limit before a run: signatures and doc comments of the functions that the issue names. No similarity.
   A signature list can reach RUN_FUEL (30 dense code lines did).
4. `prepare` (prompts and SHA256), then a comparison with the arm A prompts: only the added text differs. Then `dry`. Pattern: `s4-e-run.lang`.
5. The 6 runs in the background, one at a time. No build and no check during a run. The load was 11.25 on 2026-12-23 at 13:59.
6. Decide the filter before the runs. Proposal: give each raw output to both filters, with no more model runs. Compare C with A (filter of arm A)
   and C with A2 (new filter), so that each comparison has one difference.
7. Gate, marks, useful rate (one child process for each issue, as `newLaws` does), cause of each failure. Use counts and this sentence:
   "With 8 issues, a difference is a reason for a test, not a result." Say also that these runs have 6 issues.
New results go in `out/s4-c` and `evidence/s2/arm-c`.

## Then STEP 3
Memory topic and its `MEMORY.md` line, "S2 progress" in `S2-PROMPT.md` (it does not have the A2 result yet), the prompt for arm B, and stage. No commit, no push.

## Tell the USER (still open, from S4-C-PROMPT.md)
- An earlier session printed one line of a test issue (servo-rust-url-1155, line 30). Only the example name was changed because of it.
- The arm E builder agent overwrote the S1 `HANDOFF.md`. The older text is in `HANDOFF-S1-RECOVERED.md`. The USER decides if it goes back.
- Only the files of the arm E marks session and of the A2 step are staged. Other files of this directory, also scripts that they import, are untracked.

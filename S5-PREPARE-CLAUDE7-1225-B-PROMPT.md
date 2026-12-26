# issue-laws S2: continue the preparation of the test runs (written 2026-12-25, session claude7)

W = `/Users/oobi/Documents/issue-laws-work` (its own git repository, main at 995e0cf when this work started).
This file replaces `S5-FREEZE-CLAUDE7-1225-PROMPT.md` as the next step. Its section "Rules that stay in force" still applies.

## State

Nothing is frozen. No download, no header, no model run, no commit, and nothing is staged.
The workflow `flows/s5-prepare/` ran one time (run wf_f72a4c4c-8c8, 2 agents). Both agents returned BLOCKED, because free disk space fell below the 30 GiB floor of the disk hook (29.3 GiB at the last refusal). The runner, the two verifiers and the repair did not start.

## Decisions of the USER, 2026-12-25 (closed, do not ask again)

1. No control run for arm D.
2. Freeze arm A3 with the filter A2. Report the filter of arm A as a second number from the same saved output, with no extra model run.
3. Run all 24 test issues (20 with a law, 4 with no law), one time each. Load below 10.00 at each start. Builds of other sessions are permitted.
4. Download the crate sources with the sandbox off (download only). Write the 20 headers from the parent source only, and save their hashes before the first test run.

The question for decision 4 named the sources only. It did not name `cargo fetch` for the dependencies of the test crates, which `S4-PROMPT.md` Part 4 lists as a separate part of the downloads.

## STEP 0

1. Free disk space. If it is below the floor, tell the USER and stop. The download script needs more than 30.3 GiB before each call, plus room for 40 archives and 20 unpacked trees. That size is not known. The largest development archives (rust-decimal) are 113 MB each.
2. `langc` runs only through `mcp__langc__check` and `mcp__langc__run`, never in Bash. The download needs a run outside the sandbox. If the tool cannot do that, give the USER the `!` command.
3. Read `flows/s5-prepare/HANDOFF-freeze.md` and `flows/s5-prepare/HANDOFF-fetch.md`.

## Next work

1. Generate the workflow again, because `build.txt` changed after the last generation and the `.js` file contains the prompts: `mcp__langc__run` on `flows/s5-prepare/s5-prepare.lang` with args `["/Users/oobi/Documents/issue-laws-work/flows/s5-prepare/s5-prepare.js"]` (the entry `main` is the default, do not put it in args). Then start the Workflow by `scriptPath`. A resume of the old run is possible only in the old session. Each builder now reads its hand-off file first.
2. When it is complete: read the result, the two verdicts and `open`. Run the download entry, then `unpack` and `verify` of `s5-fetch.lang`.
3. Write `headers/s2-test.json` for the 20 issues with a law. The form is in `HANDOFF-fetch.md` or in the entries of `headers/s2-dev.json`. The authors do not see the fix source or the expected laws. Save the hash in `evidence/s2/test/HEADERS.sha256`.
4. Start `runs` of `s5-run.lang` when the load is below 10.00 (it was 59 on 12 cores on 2026-12-25).
5. Then step 5 of `S2-PROMPT.md`: the measures and the report.
6. Stage only named files.

## Facts from the first run (from the reports of the agents, not verified by a second agent)

- The A3 command has no `--no-escape`: `/opt/homebrew/bin/llama-completion -m BLOB -c 8192 -n 900 --temp 0 --seed 1 --device none -no-cnv --no-display-prompt -jf RUNDIR/schema.json -f RUNDIR/prompt.txt`. This was read in 1 of the 6 `command.txt` files and in `modelCmd` of `issue-laws.lang`.
- The backslash counts do not exist yet, so there is no decision on `--no-escape`. The rule for it is in `flows/s5-prepare/freeze.txt` item 4. It was written before a count. Do not change it after the count.
- `decideOne` of `s4-ab-score.lang` writes over the real A3 results when it gets no SITE. Always give SITE.
- `s4-a3-blocks`, `s4-a3-lists` and `s4-ab-score` accept only the 6 development names. The test needs new entries that import the pure functions. Do not change the frozen files.
- `errand-lang/build/langc` has the date 2026-12-25 11:01, after the A3 runs of 2026-12-24. The byte comparison of the 6 development requests must show that this has no effect. Give the compiler a line in `FROZEN.sha256`.
- W has no `.gitignore`, and `crates/` is untracked. Never use `git add -A`.

## Files that are not complete (do not run or stage them as they are)

- `s5-count.lang`: written, never checked or run.
- `s5-freeze-rules.lang`: the check gave exit 1 (REFUSE_TIME, the parameter name `now`, line 30). The laws were not seen RED.
- `s5-fetch-rules.lang`: 14 laws, 16 definitions are stubs on purpose. `s5-fetch-red.lang` never ran.
- `s5-fetch.lang`: the end is a broken draft; `unpack` and `verify` are missing.
- `s5-fetch-probe.lang`: temporary, delete it.

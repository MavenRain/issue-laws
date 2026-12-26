# issue-laws S2: download, headers, then the 24 test runs (written 2026-12-25, session claude7)

W = `/Users/oobi/Documents/issue-laws-work` (its own git repository, HEAD 995e0cf when this was written).
This file replaces `S5-PREPARE-CLAUDE7-1225-B-PROMPT.md` as the next step. The four decisions of the USER in that file stay closed. The section "Rules that stay in force" of `S5-FREEZE-CLAUDE7-1225-PROMPT.md` still applies.

## State

- Arm A3 with filter A2 is frozen. See `evidence/s2/test/FREEZE.md` for the counts and hashes of `FROZEN.sha256` and `RUNNER.sha256`.
- The runner `s5-run.lang` and the requests of the 24 test issues (`out/s5-prepared`) are ready. The download script `s5-fetch.lang` is ready.
- DOWNLOAD DONE 2026-12-25 22:45 by the USER: 38 of 40 archives. The 19 parent sources are unpacked, and `verify` has no fault for these 19 issues.
- mitsuhiko/minijinja#992 is missing and a new download cannot help: both SHAs in `selection.json` belong to `lorica-labs/volant` (its pull request 1228), not to minijinja. For this reason `tarballs`, `unpack` and `verify` always end with exit 1; for `verify`, only faults that name `mitsuhiko-minijinja-992` (and the `du` fault that follows from them) are expected. `selection.json` is frozen and was not changed.
- No header and no model run was made. `out/` and `crates/` must not be staged: they contain test texts and sources. Never use `git add -A`.
- The `s5-prepare` verifiers stopped at the budget limit. All five `s5-verify` checks completed. A subsequent ctxcat review with Parley covered the staged changes, including the extra `lawStart` and `lawCovers` cases. The runner and download fixes were tested offline.

## STEP 0

1. The download and `unpack` are done for 19 issues (see State). Do not start them again.
2. Free disk space must be above 30.3 GiB. It was 45 GiB at 22:48, after `unpack`.
3. `langc` runs only through `mcp__langc__check` and `mcp__langc__run`.
4. Start the entry `check` of `s5-run.lang` (exit 0 wanted).

## Next work

1. DONE: `unpack` and `verify` for 19 issues. Leave each fix archive packed until the headers are frozen.
2. Write `headers/s2-test.json` for the 19 issues with a law that have a parent source (not minijinja#992). The form is in the entries of `headers/s2-dev.json` and in `flows/s5-prepare/HANDOFF-fetch.md`. The authors use only the parent source. They do not see the fix, the expected laws or an output of the model. The runner checks only the hash of this file, not its content: check that it has 19 objects and that the ids are the right names.
3. Save its shasum line in `evidence/s2/test/HEADERS.sha256`, before the first run.
4. The runs. The USER must start them in a normal terminal window, when the load is below 10.00:

       /Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s5-run.lang runs

   Do NOT start `runs` with `mcp__langc__run`. That tool stops the loop after 600 s at most, and a run that is cut in the middle is lost. Do not start two `runs` at the same time: there is no lock. Exit 3 means that the load is too high or cannot be read: start it again later, finished issues are skipped. Exit 1 means stop and look.
5. `s5-run.lang` entry `laws`, then step 5 of `S2-PROMPT.md`: the measures and the report. The report must name the limits in the last section of `FREEZE.md` (3 issues with lines after the 40-line limit).
6. Stage only named files.

## Open

- CLOSED by the USER 2026-12-25 (do not ask again): minijinja#992 counts for precision and recall only. All 24 model runs stay. "Useful" is reported on 19 issues, and the report says why. No frozen file changes.
- CLOSED by the USER 2026-12-25 (do not ask again): `cargo fetch` for the 19 test crates is approved, download only, no build. Prepare one errand-lang script with the 30 GiB disk floor; the USER starts it with `!`. The size is not known. It is needed only for "useful", so the headers and the runs do not wait for it. Resolving can need the harness crates (`S4-PROMPT.md` Part 4): look at how `s3-run.lang` builds them first.
- The tool `mcp__langc__job` appeared on 2026-12-25 evening. If `mcp__langc__run` now has a `background` field, read its time limit before you decide who starts `runs`.
- If `check` fails for one of the two compilers, another session built it again. `out/s5-pinned` has copies with the frozen hashes. Do not write over the compiler of the other session: ask the USER.
- Do not upgrade Homebrew packages before the last run (llama.cpp, ggml, libomp, openssl).
- `--no-escape` was never used in a model run. The text and the parser code of the library show that the program knows it.
- `unpack` now rejects archives with more than one top directory. If `runs` stops at an incomplete run directory, preserve it and ask the USER how to record the interruption. Do not retry the issue or supply a replacement `run.txt`.
- `s5-freeze-rules.lang` does not pass its check and nothing imports it. It is not staged.
- `repair-mutate` gave no result for `startAct`, `usedAct`, `covers` and `requestFiles`. They were tested only with mutants made by hand.

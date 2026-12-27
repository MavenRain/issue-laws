# The test run is frozen: arm A3 with the filter A2

Date: 2026-12-25, before any model run on a test issue.

- Hashes: `FROZEN.sha256`, 82 files. SHA256 of that file: e26a652c5a4a18fc9f2a97c66cfc0503fa0d07bc02b1386f5b64db399cd2fec5
- Hashes of the runner: `RUNNER.sha256`, 89 files. SHA256 of that file: 71a6babeb4a77e0250e0bf3539c594bbbad03505474f4a56612fc62566ef5c8e (written again on 2026-12-27, before the first run, for the new load limit)
- Check before each session with test runs: `s5-run.lang check`. It verifies the two lists and must give exit 0. The entries `runs` and `laws` start with the same check.

## Decisions of the USER, 2026-12-25

- Arm A3 with the filter A2 is frozen for the test.
- The filter of arm A is reported as a second number. It uses the same saved output, with no extra model run.
- All 24 test issues run one time each: 20 with a law and 4 with no law (role "test" in `evidence/s2/issues/selection.json`).
- The load is below 60.00 at the start of each run (it was 10.00 until 2026-12-27, see "The load limit"). Builds of other sessions are permitted.
- Freeze import headers before the first run for the 19 test issues with a law and a usable parent. The exception for `mitsuhiko/minijinja#992` below applies to headers and the usefulness measure only. All 24 issues count for precision and recall.
- There is no control run for arm D.

## The load limit

Decision of the USER on 2026-12-27, before the first run on a test issue: the limit is 60.00 and not 10.00. No output of a test issue existed.

- Reason: the load of this machine was above 10.00 for most of the time, so the runs did not start.
- What the limit protects: a run that reaches its time limit counts as 0 laws. Three runs of arm A reached the old limit of 240 s. The load was 229 a short time after them. The limit for each test issue is 900 s.
- Measured on the development issues: 13 to 39 s for each run of A3 and B at a load of 2 to 9, and 46 to 71 s for each run of D with a load of 16 to 33 at its end. No run was measured between 57 and 229.
- Preflight on 2026-12-27 with the test command, `startedRun` of the runner and the background tool that starts the test runs: ron-rs-ron-599 (load 12.85 at the start, 56.20 at the end, 57 s) and paupino-rust-decimal-829 (56.20 at the start, 43.46 at the end, 71 s). Both outputs are equal to the saved A3 output byte by byte. So on these 2 issues the load changed the time and not the answer.
- Changed: `testLoadLimit` and `lawStart` in `s5-run-rules.lang`, one message and the load values of `trial` in `s5-run.lang`, and `RUNNER.sha256`. The prompts, the schemas, the model, the command, the filters and `FROZEN.sha256` are the same.
- For the report: the run times of the test issues are not comparable with the run times of A3 and B.

## The command

    /opt/homebrew/bin/llama-completion -m /Users/oobi/.ollama/models/blobs/sha256-85e4a5b7b8ef0e48af0e8658f5aaab9c2324c76c1641493f4d1e25fce54b18b9 -c 8192 -n 900 --temp 0 --seed 1 --device none -no-cnv --no-display-prompt --no-escape -jf RUNDIR/schema.json -f RUNDIR/prompt.txt

This is the command of A3 (`modelCmd` in `issue-laws.lang`) with one more option, `--no-escape`. The limit is 900 s for each issue.
The model program is Homebrew llama.cpp 1.1.0 with ggml 1.1.1. The computed SHA256 of the model blob is equal to the digest in its name.

| Part | Script and entry | Pure function |
|---|---|---|
| request | `s4-a3-run.lang prepare`, which starts `s4-a3-one.lang one ISSUE`; block forms: `s4-a3-blocks.lang forms ISSUE BLOCK` | `promptA3`, `schemaA3` in `s4-a3.lang` |
| filter A2 (the result) | `s4-ab-score.lang decideOne`, started by `s4-ab-decide.lang decide` | `filterFixed` in `s4-a2.lang` |
| filter of arm A (second number) | the same | `filterClaims` in `issue-laws.lang` |

## Decision on `--no-escape`

The rule was set before the count: if a test text has a backslash, the fixed part of the prompt has none, and the program changes escapes by default, then the command gets `--no-escape`.

| Text | Backslashes |
|---|---|
| 24 test texts | 45 in total, in 5 texts |
| 6 development texts | 0 |
| fixed part of the A3 prompt | 0 |

The 5 texts: servo-rust-url-1155 10, kivikakk-comrak-972 29, petgraph-petgraph-974 1, sharksforarms-deku-603 4, apache-datafusion-sqlparser-rs-2642 1. Only the counts were printed (`s5-count.lang`), not the texts.

What the program does, from the machine code of `libllama-common.1.dylib` (`objdump -d`, no run of the program):

- The handler of `-f` calls `read_file` (0x87994), stores the text at offset 0xf48 of its parameter record, and removes one line end at the end.
- `common_params_parse` tests one byte (0x790d0 to 0x790d8). If the byte is 1, it gives the string at offset 0xf48 to `string_process_escapes` (0x790dc, 0x790e0).
- The two offsets are equal, so the prompt of a `-f` file is changed. That the byte is the option `--escape` is a conclusion from the code, not a test.
- The help text gives processing as the default. This is from line 25 of `S4-B-EMBED-HANDOFF-2026-12-24.md`. The help was not printed again.

Decision: the test command has `--no-escape`, because the model must see the issue text without a change.
No development text has a backslash, so A3 did not run with a changed issue text.
`--no-escape` was tried in a model run for the first time on 2026-12-27, on 2 development issues (see "The load limit"). Their texts have no backslash, so the effect on a text with a backslash was not tested.

## The files today are the A3 files

| Check, without a model | Result |
|---|---|
| the 6 development requests made again, `prompt.txt` and `schema.json` compared with `out/s4-a3/` byte by byte | 6 of 6 equal |
| both filters on the saved A3 output, 4 result files for each issue compared | 6 of 6 equal |
| laws with the filter of arm A | 11 |
| laws with the filter A2 | 13 |
| `verify` on `FROZEN.sha256` | exit 0 |
| `verify` on a good copy of 3 files, and on a copy with one changed byte | exit 0, exit 1 |

Git does not track the frozen scripts, so git cannot show if they changed before today. The table shows that they give the saved A3 results.

## Development numbers of A3

| Number | Filter of arm A | Filter A2 |
|---|---|---|
| precision | 4 of 11 | 6 of 13 |
| recall | 4 of 12 | 6 of 12 |
| useful | 4 of 11 | 6 of 13 |
| precision with K1 as extra | 3 of 11 | 5 of 13 |
| recall with K1 as extra | 3 of 12 | 5 of 12 |

These numbers were tuned on the 6 development issues. They are not a measurement of the method on new issues.
Only the law counts 11 and 13 were made again for this freeze. The marks come from the earlier evaluation.

## What the lists have, and what they do not have

- `FROZEN.sha256` has the request builder and the filters with all their imports, both compilers, `prelude.lang`, `jq`, the model blob, the model program with its llama and ggml libraries, the 24 test texts, `selection.json`, `expected/s2-expected.json` and `expected/s2-README.md`.
- `selection.json` and `s2-expected.json` have the hashes of `evidence/s2/issues/SHA256.txt`. That file has no line for `s2-README.md`, so its hash here is the first one.
- The two compilers are in the checkouts of errand-lang and repair-lang. A new build there makes `verify` give exit 1.
- The frozen entries accept only the 6 development names. The test uses a new runner, `s5-run.lang`, that imports the same functions.
- `RUNNER.sha256` has the runner with all its imports, and the files `SHA256.txt` and `status.txt` of the 24 requests in `out/s5-prepared`. `s5-run.lang freezeRunner` writes it, and refuses when `out/s5-test` exists. After a change of a runner file before the first run: write the list again and put its new hash in the line at the top.
- The import headers are not in the two lists. Their hash line goes in `HEADERS.sha256` in this directory. `runs` refuses without it.
- System programs such as `/bin/cat`, and system libraries, are not in the lists.
- Three Homebrew libraries that the model program loads are not in the lists. Their SHA256 on 2026-12-25: libomp 23.1.6 `358cc27d41211ea2d8ff19a393e646ae3b1dea051a3e2d8d91d7a6bd57f26403`, libssl 4.1.0 `ff53993763e8c0752e6f2242c93cec89b7192ed626b7e2b8c037b55ab5ef1896`, libcrypto 4.1.0 `1cb6992587bf12e4ff748cf9b3d5d8bec7f68b801dafbb795c9a446eb31fc7b1`. Do not upgrade Homebrew packages before the last test run.
- `out/s5-pinned` has copies of the two compilers with the frozen hashes, in case another session builds them again.

## Known limits of the frozen arm on the test texts (found before the first run, nothing was changed)

- The schema permits only the first 40 lines with text as the line of a claim. In 3 test issues, lines are after that limit: Ogeon-palette-482 (8 lines), uuid-rs-uuid-881 (9), image-rs-image-2918 (10). No development issue reached it. The report must name this.
- One candidate list of image-rs-image-2918 has exactly 40 entries, the limit. It is probable that candidates were cut there.
- `runs` reads the first of the three load averages, as in the earlier arms.
- mitsuhiko/minijinja#992 has no usable parent and fix. `selection.json` has two commits of a different repository for it: pull request 1228 and both SHAs belong to `lorica-labs/volant`. GitHub gives HTTP 404 for them in `mitsuhiko/minijinja` (2026-12-25, found by the download, before the first run). So "useful" (fails on the parent, passes on the fix) cannot be measured for this issue. `selection.json` was not changed. Decision of the USER on 2026-12-25, before the first run: the issue counts for precision and recall only, and "useful" is reported on 19 issues.

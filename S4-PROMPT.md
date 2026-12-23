# issue-laws S2, step 4: the arms (written 2026-12-22, claude7)

Do step 4 of `/Users/oobi/Documents/issue-laws-work/S2-PROMPT.md` (sections "Step 4: arms" and "Step 5: measure").
Start with arm A on the 6 new development issues. No model has run on them yet.

## Limits (USER)

- D1 to D3 are ruled. Do not ask them again.
- NO training of any kind. Frozen models only. A frozen embedding model is permitted.
- Do not edit `expected/s2-expected.json`. Do not commit or push.
- No model run on a test issue before the freeze (part 4 below) and the USER go.
- New scripts in errand-lang only. Read `/Users/oobi/Documents/errand-lang/SKILL.md` first. Laws first, RED then GREEN. Do not weaken a law. Use the most precise types.
- A Bash call only runs `langc run` or `errgrep`, with no pipe, chain or env prefix. Put all steps in one entry of one script.
- Third-party code is built and run in the sandbox only, offline, with cargocho `-j 2`, one crate at a time.
- One model at a time, in the sandbox, with `--device none`.
- Carry these limits into each subagent prompt.

## State

| file | state |
|---|---|
| `issue-laws.lang` | arm A: S1 + changes 1 and 3 (R3). `main FILE OUTDIR LABEL` runs one issue |
| `s2-dev.lang` | driver for synthetic and bytesize #212 only: `trial NAME`, `runs NAME`, `check NAME` |
| `evidence/s2/issues/` | issue texts (`NAME.txt`), `selection.json` with role, parent SHA and fix SHA |
| `expected/s2-expected.json`, `expected/s2-README.md` | 48 expected laws and the matching rule, frozen |
| `headers/s2-dev.json` | headers of the 6 new development issues. All of them compile on parent and fix |
| `s3-adapter.lang` | law to Rust test. `checksOfClaim` takes a `Claim` of `issue-laws.lang` |
| `s3-run.lang` | `dev` = control without a model: 12 of 12 fail on the parent and pass on the fix |

Gaps:
- `s3-run.lang` reads the forms of the expected file. It has no entry that reads the claims of a model run. Write it in part 2.
- bytesize #212 has no entry in `headers/s2-dev.json`, and the synthetic issue has no repo. For these two, report precision and recall only, or add a bytesize header (its archives and crates need a download, thus a USER approval).
- The headers of the 20 test issues are not written, and their sources are not downloaded.

## Part 0: check the state

Compare the SHA256 of `expected/s2-expected.json` with `evidence/s2/issues/SHA256.txt`, and the other files with `evidence/s2/control/SHA256.txt`. Stop if one is different.

## Part 1: arm A on the 6 new development issues

1. Write a driver that takes the 6 development issues from `selection.json`. Refuse each issue that does not have the development role, and state this as a law. This is the guard against a run on a test issue.
2. Run arm A one time for each issue: same model blob, temperature 0, seed 1. Save the prompt, schema, model output, report and wall time.
3. Known limit: the evaluator stops with RUN_FUEL on a text of 30 dense code lines (12 lines passed). Report such an issue as "no output", and do not shorten its text.
4. Mark each law with the rule in `expected/s2-README.md`: match, line error, duplicate, allowed, unclear, wrong or extra.

STATUS 2026-12-22: part 0 DONE (compare again at the start of a session). Part 1 PARTIAL: `s4-arm-a.lang runs` ran each issue one time.
ron, rust-decimal and quick-xml gave output (marked in `evidence/s2/arm-a/MARKS.md`). geo, image and wkt reached the 240 s model limit.
Do not run `s4-laws.lang start` again: it writes over the RED record. `s4-arm-a.lang runs` refuses a run directory that exists.

PARTS 1, 1b AND 2 ARE DONE (2026-12-22, arm A). 6 issues: 2 of 12 expected laws found, 8 laws emitted, 0 useful, 1 true but does not detect,
7 not evaluable. PART 3, ARM E IS DONE (2026-12-23): 0 of 8 programs legal, `evidence/s2/arm-e/MARKS.md`. NEXT = `S4-C-PROMPT.md`, on a USER decision. The STATUS lines in parts 1b and 2 below are history.

## Part 1b: the 3 time-outs (DONE: the one second run of geo, image and wkt is used)

1. Only after the USER agrees. No output of the first runs was seen, so nothing was tuned on it. Report both runs.
2. First look at `/usr/bin/uptime`. Do not start while the load average is high (it was 229). Record it before and after each run.
3. Write to `out/s4-a-run2/NAME`. Keep `out/s4-a`. Use the guard `planOf` of `s4-guard.lang`, and keep the prompt and schema identical (`cmp`).
4. If a run reaches the limit on a quiet machine, the 240 s limit in `withSchema` of `issue-laws.lang` is the next single change.
5. Mark the laws and complete the table in `MARKS.md`.

RESUME with `S4-RESUME-PROMPT.md` (state and next steps).
STATUS 2026-12-22 (claude7): the USER agreed to one second run of geo, image and wkt. Hashes OK again. `s4-rerun.lang` (laws RED, then
implemented, GREEN, each stub refused) + `s4-run2.lang runs`: it waits for a 1-minute load below 4.00 (at most 20 x 15 s for each issue),
and writes `out/s4-a-run2/NAME/` with `run.txt` and `load.txt` (load before and after).
STOPPED at 15:09 BEFORE any model run (load 6 to 14; `out/s4-a-run2` is empty), so the one agreed second run of each issue is still NOT used.
Reason: the session "Errand-lang D1 and D2 install" runs a scan and a build, then replaces `errand-lang/build/langc`. Wait for its message that
all three ended, then start `runs` one time. Use the old compiler for the second run, so that the compiler is the same as in the first runs
(`langc` is set in `s3-fetch.lang`): `/Users/oobi/Documents/errand-lang-work/dedekind/install/safe/langc`. The other session says that no step
moves this file, and that `errand-lang/build/langc-2d780b6` has the same bytes but moves back if the install fails. Compare the SHA256 before the run:
b5cfc51de2d1dad11f1e13df72c4b3dff8e9323c22ff8d94d6c5c5b51ea45242 (build of 2d780b6, file time 2026-12-20 06:35, so it is older than the first
runs; that the first runs used it is probable, not recorded). After the second run, tell that session that it can remove the old file.
Check the S4 scripts and `issue-laws.lang` on the new compiler (not done).
An issue whose directory exists in `out/s4-a-run2` has had its run: do not run it again.
STATUS 2026-12-22, part 2: PARTIAL. DONE for ron, rust-decimal and quick-xml: control 12 of 12 useful; model laws 4 emitted, 0 useful,
4 not evaluable (`evidence/s2/arm-a/useful/USEFUL.md`). Open: part 1b, then `s4-rate.lang secondRuns`. Part 1b waits for the message of the session
"Dedekind INSTALL-RESUME-PROMPT". Do not run `s4-rate.lang part2` or `s4-claims-gate.lang red` again.
Control form for rust-decimal E5 (`same_as` with two expressions): the function claim is `to_f32` and `parse`, the names in the header.

## Part 2: useful rate

1. Add an entry that sends the claims of a model run through `checksOfClaim` on parent and fix, with the same header for all arms.
2. A law that does not compile is "not evaluable". Count it separately, never as a pass.
3. Positive control before the model claims: the expected laws as claims must give the results of `TABLE-dev.tsv`.

## Part 3: the other arms, one at a time, on the 8 development issues

Suggested order: E, C, B, D. E needs no new component, C uses the parent sources that are on disk, B needs an embedding model that has not been probed, and D needs hand-written examples.
- E: the same model writes repair-lang text directly, with the prelude in the prompt. Measure the legal rate with `langc check`.
- C: A + signatures and doc comments from the PARENT revision, never from the fix.
- B: probe `nomic-embed-text` first (offline, CPU, no server; read its model card for the prefixes). Then rank the candidates for each issue line and keep the top k.
- D: A + the nearest worked examples from a small hand-written set with no evaluation issue in it.

Compare each arm with A. Do not combine arms before each has its own result. Do not use similarity to decide that an issue implies a law.
Before you record that an arm failed, find the cause: raw output, a positive control, one factor for each run.
The suspect of the known false round_trip (`Bytes` then `Bytes`, bytesize #212) is the function-name extractor. It can change on development issues only, one change at a time.

## Part 4: freeze, then the test run (OPEN USER items)

1. Freeze the prompts, k and the extractor. Save the hashes.
2. Ask the USER to approve the downloads with the sandbox off: the source archives of the 20 test issues at parent and fix (at most 40 `gh api` calls), and then `cargo fetch` for their harness crates. The earlier approvals do not cover them.
3. Write the 20 test headers from the PARENT source only, and save their hashes, before the first test run.
4. Ask the USER for the go. Then run the 24 test issues one time for each arm. If a defect makes a second run necessary, report both runs.

## Report

- Use the measures of "Step 5: measure" in `S2-PROMPT.md`. Give counts, not only percentages. n = 1 run for each issue and arm.
- With 8 development issues, a difference between two arms is a reason for a test, not a result.
- Include "Known limits to put in the report" from `S3-RESUME-PROMPT.md` and "Limits to state in the report" from `S2-PROMPT.md`.

## Traps

- The hook `successive-bash-guard` refuses a second Bash call in one user turn. A finished background job starts a new turn, and one `langc run` passed in each of those turns (2026-12-22).
- Foreground calls are cut at 240 s. Run the model and the builds in the background.
- An entry can exit 0 when one of its steps failed (`fetchCrates`, `s2-dev.lang`). Read the exit code of each step in the output.
- Do not run these entries again, they overwrite files: `s2-pick.lang` `pick` and `record`; `s3-fetch.lang` `tarballs`, `tarballsRest` and `unpack`.
- errand-lang: `check --json` shows one diagnostic at a time. A list literal parses only in argument position. There is no `let`.

## Next steps after each part

Update "S2 progress" in `S2-PROMPT.md` and the memory topic `project-issue-laws.md`.

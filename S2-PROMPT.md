# issue-laws S2: paired-issue evaluation and embedding comparison

Written 2026-12-22, before S1 was complete. S1 is complete now, and "S1 results" below is filled in.

GOAL: measure if the laws that issue-laws emits are implied by the issue, and if a frozen embedding model improves
them. S1 shows only that the pipeline works on one or two issues.

## Rules to carry (USER)
- NO training of any kind: no adapter, soft prompt, probe or learned head. Frozen models only.
- New scripts in errand-lang only. Read /Users/oobi/Documents/errand-lang/SKILL.md first.
- One errand script and one `langc run` for each Bash call. No `;`, `&&`, `||`, pipes, env prefixes. No curl or
  wget. No rg, grep, sed, awk.
- Laws first, RED then GREEN. Never weaken a law. Most precise Path/PathP types. Guest `family` is refused in both
  languages (REFUSE_DATA), so domain types are aliases. Say so in the report.
- Do not commit or push without the USER. Carry these rules into every subagent prompt.

## STEP 0: check S1
Read S1-PROMPT.md ("Test issue"), HANDOFF.md and the section below. Do not start S2 until all of these are true:
1. evidence/green.json has `ok: true`, and `controls` exits 0 with 5 accepted and 5 refused (PATH_END).
2. out/synthetic/ and the real-issue output directory each have a report.txt.
3. expected/bytesize-212.md is older than the first model output for that issue.
If one is false, finish S1 first.

## S1 results
Filled in 2026-12-22. n = 2 issues, one model run for each. This shows that the pipeline works. It does not measure quality.
Frozen model, temperature 0, seed 1. Both outputs passed the repair-lang gate (exit 0).

| issue | emitted | right | wrong | missed | model time |
|-------|---------|-------|-------|--------|------------|
| synthetic (no expected file; marked against its text after the run) | 3 | 3 | 0 | 1 | 12.2 s |
| bytesize #212 (expected/bytesize-212.md, written before the run) | 4 | 0 | 4 | 4 of 4 | 27.5 s |

Synthetic: Fails on `parse_duration("")`, Returns `Duration::from_millis(1500)` and RoundTrip format then parse are right.
Missed: NeverPanics parse_duration (line 5, "should never be able to crash the process").

bytesize #212: kind, call and cited line are right in all 4 laws. The value is wrong in all 4:
| line | emitted value | expected value | source of the emitted value |
|------|---------------|----------------|-----------------------------|
| 8 | `1.0M` | `"1.0 MiB"` | GNU numfmt output, line 16 |
| 9 | `1.0M` | `"1.0 MB"` | the same |
| 10 | `1.0M` | `"1.0 GiB"` | the same |
| 11 | `1024.0K` | `"1 MiB"` | current wrong output of the short format, line 14 |
All 4 expected values were in the value enum. No extra laws, no contradictions, no duplicates.

What this gives S2 (do these on development issues only, one change at a time):
- Extractor defect, confirmed by reading the code: `isNumber` accepts each text that starts with a digit and has no `:`, so
  `1.0M` and `1024.0K` are "values". They are not Rust expressions, and a Rust test with them does not compile. The gate
  cannot see this, because values are source text. Not corrected in S1: the brief forbids tuning on the real issue.
- Hypothesis, NOT tested: the grammar causes the wrong values. The prompt does not list the candidates, so the model does
  not know that a string value starts with an escaped quote. If it writes `1` first, only the unquoted candidates remain.
  Test: list the values in the prompt, or let the model select a value by its number.
- `functions` had `Bytes`, `unit`, a test name and `no_std`. None of them is a function of the crate. No claim used them.
- Size limit: the evaluator stops with RUN_FUEL (20000000 steps, exit 125) on a synthetic text of 30 dense code lines.
  12 lines passed. Each extractor scan is done again by `truncations`: compute the lists one time to get more margin.
- The first `main` start in S1 stopped with RUN_OOM before the model. Cause: `bind` over the pieces in `piecesCalls`,
  `piecesValues` and `piecesFunctions` reclaims nothing. Correction: a `fold` with the results as accumulator (lawPieces).

## S2 progress (2026-12-22, claude7). Nothing committed or pushed.
ARM D DONE, 2026-12-25 (staged, not committed): 6 of 6 model runs done, 13:02 to 13:21, each exit 0 on its first start,
load at start 8.23 to 9.94 (limit 10.00). USER decision of 2026-12-25: no wait helper, start directly, other sessions may
build during the runs. 8 claims: 5 match, 2 extra, 1 wrong (ron). Two sets of marks agree on all 8. Both filters keep the
same 8. Precision D 5 of 8; A3 4 of 11 (filter of arm A) and 6 of 13 (filter A2). Recall D 5 of 12; A3 4 of 12 and 6 of 12.
With K1 as extra, D has 4 of 8 and 4 of 12. Useful rate, measured: D 5 of 8; A3 4 of 11 and 6 of 13. Gained: wkt E1 (both
filters), image E1 (filter of arm A only). Lost: ron E1 (both), geo E1 (A2 only). D is not better than A3 on both filters.
n = 1, 6 issues: a reason for a test, not a result. Evidence: `evidence/s2/arm-d/MARKS.md` and `COMPARE.md`. Open for the
USER: control runs or not (recommendation: no), which arm and filter to freeze (recommendation: A3 with A2), go for the 20
test issues and their load limit. wkt of arm B is open too (`S4-B-RESUME5-PROMPT.md`). Next:
`S5-FREEZE-CLAUDE7-1225-PROMPT.md`.

ARM D, 2026-12-24 (staged, no model run): the set of 12 made-up examples is frozen (`evidence/s2/arm-d/SET-FREEZE.md`). The rules of the D
prompt are built. The 19 laws in `s4-d-rules-laws.lang` rejected all 28 wrong bodies in `s4-d-gate.lang`. Work remains on the embedding step, the runner,
the 6 runs (load below 10.00), then the comparison with A3 only. wkt of arm B is open too. Next: `S4-D-RESUME1-PROMPT.md`.

STEP 0 passed. USER rulings 2026-12-22 (do not ask again):
- D1 = 8 development + 24 test issues, with the 4 no-law issues in the 24.
- D2 = yes, in the sandbox: fetch first, then build and test offline, cargocho `-j 2`, one crate at a time, 4 GB limit.
- D3 = Claude runs `gh` with the sandbox off, read-only calls, one errand script. The permission check can refuse it.

Development changes, one at a time (driver s2-dev.lang: `check NAME`, `runs NAME`, `bare NAME`; S1 source saved as
evidence/s2/issue-laws-s1.lang; RED and GREEN checks in evidence/s2/). Same model, temperature 0, seed 1, n = 1 run each.
1. `isNumber` accepts only Rust number literals (lawNumber; RED: the old one accepted 16 of 20 texts that are not numbers).
2. The prompt lists the value enum as JSON strings after the issue, in the user turn (valueList, lawValueList).

| run | change | synthetic | bytesize #212 |
|-----|--------|-----------|---------------|
| S1 | none | 3 right, 1 missed | 0 of 4 right: `1.0M` x3, `1024.0K` |
| R1 | 1 | same 3 claims as S1 | 0 of 4 right: `1024.0` x3, `1024` |
| bare | R1 prompt, NO grammar | not run | value text right on all 4 lines: 1.0 MiB, 1.0 MB, 1.0 GiB, 1 MiB |
| R2 | 1 + 2 | WORSE: 2 right, 1 wrong (round_trip in the reverse order of issue line 9) | WORSE: 0 of 4 right (`1024.0` x3, `1024`), and a false `fails` on each of the 4 calls; all 8 reported as contradictory, 0 laws emitted |
| R3 | 1 + 3 | same model output as R1 (3 right) | BETTER: 4 of 4 expected laws right, 1 wrong extra (line 20, round_trip `Bytes` then `Bytes`) |

RESULT: the hypothesis "the values are wrong because the prompt does not list the candidates" is NOT supported. The list was
in the prompt (out/s2-r2-*/prompt.txt), all 4 values stayed the same as in R1, and both issues became worse. Change 2 is
backed out; its text is in evidence/s2/r2-value-list.md. issue-laws.lang = S1 + change 1: check exit 0, 346 typed
(evidence/s2/final.json), controls 10/10.

Hypothesis of change 3 (TESTED as R3, SUPPORTED, KEPT; result below): the form of the string candidates is the cause. The enum holds `"\"1.0 MiB\""`, but without the
grammar the model writes `"1.0 MiB"`. If it starts a value with `"1`, only unquoted candidates (`1024.0`, `1024`, `1`, ...) stay legal.
Test, one change on top of R1: put string values in the enum WITHOUT the Rust quotes, and let the decoder map each entry
back to its Rust literal. Law first: the map must be one-to-one. When a string and a code value have the same text (`"1"` and `1`),
keep the quoted form for the string. Then compare with R1 on both development issues.
Caution: the `bare` run also differs from R1 in its fields (no `call`), so it does not isolate the grammar as the only cause.
Known scanner limit, not changed: `1e-3` in an issue is split into `1e` and `3`.

R3 RESULT (2026-12-22, n = 1 run for each issue): change 3 is kept. issue-laws.lang = S1 + changes 1 and 3, 357 typed.
- Code: `shownOf` removes the outer quotes of a Rust string literal, and keeps them when the bare text is also another
  candidate. `valueOfShown` maps the model text back. `lawShown` states that each shown value of a list with collisions gives
  back its own literal, and that the decoder refuses the quoted form. The law covers that list and not all lists: the
  checker has no induction. RED evidence/s2/red-shown.json (PATH_END at lawShown), GREEN evidence/s2/r3.json, controls 10/10.
- The prompts of R3 and R1 are identical (`cmp` exit 0), so the value enum is the only difference between the two runs.
- An empty Rust string is shown as an empty text. No run selected it. Look for it in the later development runs.
- Remaining error: `functions` has `Bytes`, `unit`, a test name and `no_std`, and the model used `Bytes` for a false
  round_trip. R1 also had a false 5th claim on line 20 (a duplicate `returns`, removed by the filter). Do not refuse
  round_trip f f: it is a legal law (an involution). The extractor of function names is the suspect. Not changed.
- Driver: `s2-dev.lang trial NAME` = check, controls, both issues, comparison with R1.

STEP 1 STARTED (s2-select.lang: `fetch`, `one CHUNK`, `list`, `texts`; the `gh` calls need the sandbox off, D3):
- evidence/s2/pool/CHUNK.jsonl = 732 closed issues from a search of 77 library repos, created after 2025-08-01, with a linked PR: text, PR
  number, fix SHA, parent SHA (first parent of the merge commit), number of changed files. No diff was read.
- A body of 5000 or more characters has no text there. A second screen (body at most 2500, at most 12 changed files, a call in
  the text, no patch) gives 265 issues in evidence/s2/pool/group-a.txt to group-d.txt, for reading.
- The shortlist is evidence/s2/pool/SHORTLIST.md: all 265 read, 28 law candidates, 8 no-law candidates, reserves, rejects with reasons.
  It is agent output. The quotes were not checked against the texts.
STEPS 1 AND 2 DONE 2026-12-22 (nothing committed or pushed, no model run on these issues, no fix diff opened):
- evidence/s2/issues/README.md: 34 accepted issues (6 + 20 with a law, 4 with no law, 4 reserves), decisions, issue texts, rejects.
  177 of the 702 rejects have no individual reason. The shortlist agents did not record one.
- expected/s2-expected.json and expected/s2-README.md: 48 expected laws and the matching rule. Do not edit them. Hash in
  evidence/s2/issues/SHA256.txt. All 70 cited texts are on their lines; no call was compiled.
- Script: `s2-pick.lang` (`quotes`, `cites`, `pick`, `record`, `gaps`). Do not run `pick` or `record` again: they write over the files.

STEP 3 DONE FOR THE DEVELOPMENT ISSUES 2026-12-22 (nothing committed or pushed, no model run). Table: evidence/s2/control/TABLE-dev.tsv.
- All 12 development expectations fail on the parent and pass on the fix: ron#599 E1, rust-decimal#829 E1 to E5, quick-xml#1074 E1,
  geo#1605 E1, image#2693 E1, wkt#169 E1 to E3. All 9 header rows are evaluable. No header and no expected law was changed.
- The last 5 on the parent: geo gives `[0, 2]` (wanted `[0, 1, 2]`), image gives `None` (wanted `Some(Png)`), and wkt gives a value
  for each of the 3 texts that must fail. These are the defects that the issues report.
- The missing crates came from `s3-run.lang fetchCrates` (USER approval, sandbox off, download only, 6 of 6 exit 0). The build and the
  run were in the sandbox, offline. The other 20 headers of item 1 below (test issues) are NOT written.
- Adapter s3-adapter.lang: check exit 0, 422 typed. With a stub for each of 5 definitions, the check refuses at the law of that
  definition (evidence/s2/red/). A toy crate with known bugs gives the wanted result in all 14 rows (TABLE-toy.tsv).
- Item 4 below is done on the toy crate only. No development expectation has an `Err` value.
- NEXT = S4-PROMPT.md: step 4, the arms, on the development issues first.

STEP 4 PART 1, ARM A, PARTIAL 2026-12-22 (nothing committed or pushed, no test issue run). Marks: evidence/s2/arm-a/MARKS.md.
- Hashes of part 0 all match. Guard s4-guard.lang: RED at lawRole, then GREEN, and each of 3 stubs is refused at its own law.
- 3 of 6 issues gave output (ron, rust-decimal, quick-xml): 4 laws emitted, 0 match, 4 extra; 0 of 7 expected laws found; 3 of 3 legal.
- 3 of 6 (geo, image, wkt) reached the 240 s model limit: no output, 5 expectations not measured. Load average 229 a short time after
  the runs, so machine load is the probable cause (not confirmed).
- Misses: ron = right law selected, then removed with a false `fails` by the contradiction filter; rust-decimal = 5 of 5 not in the
  candidates; quick-xml = `trimmed` was a candidate, the model selected `Text::new`.

STEP 4 PARTS 1, 1b AND 2, ARM A, DONE 2026-12-22 (final numbers: 2 of 12 expected laws found, 8 emitted, 0 useful, 1 true but does not detect, 7 not evaluable; NEXT = `S4-PART3-PROMPT.md` on a USER go; the rest of this block is the earlier partial state) (nothing committed or pushed, no model run). Results: evidence/s2/arm-a/useful/USEFUL.md.
- Positive control: 12 of 12 expected laws useful (parent fail, fix pass), the same as evidence/s2/control/TABLE-dev.tsv.
- Model laws of the first runs (ron, rust-decimal, quick-xml): 4 emitted, 0 useful, 4 not evaluable, 0 wrong, 0 true-but-does-not-detect.
  "Not evaluable" does not show that a law is false. n = 1 run for each issue and arm.
- ron line 36, never_panics `target`: the name is not in the header, 0 checks.
- rust-decimal line 1, fails `to_f32_is_correctly_rounded()`: E0425, no such function.
- quick-xml line 1, never_panics `Text::new`: not in the header, 0 checks.
- quick-xml line 3, fails `Text::from("café").trimmed()`: E0277, the call returns text, not Result or Option.
- OPEN: part 1b (the second runs of geo, image and wkt are NOT run and NOT used; wait for the Dedekind session), then `s4-rate.lang secondRuns`,
  and a check of the S4 scripts and issue-laws.lang on the new langc. NEXT = S4-RESUME-PROMPT.md.

STEP 4 PART 3, ARM E, DONE 2026-12-23 (not committed; no test issue run; all 8 runs used). Marks: evidence/s2/arm-e/MARKS.md.
- 0 of 8 programs legal, 0 of 23 definitions legal alone. 6 new issues: recall 0 of 12, precision "no legal law", useful "not applicable, 0 legal laws".
- Causes, tested on copies (evidence/s2/arm-e/CAUSES.md): 17 laws have a byte string that is not closed at its own end, 5 (rust-decimal) have no VALUE,
  1 (image) reached the token limit. The same strings rendered again are legal for 17 of 23.
- Diagnostic, not a score: with correct text 0 of 23 would clearly match an expected law, 6 are open, 17 would not. 0 of 23 function names are right.
- Arm A for comparison: recall 2 of 12, precision 2 of 8. n = 1 for each issue, and 6 factors are different. Arm E does not show that the selection is wrong.
- NEXT = S4-C-PROMPT.md. It starts with a USER decision: correct the filter of arm A first, or arm C now. (Closed: the filter first, see A2.)

STEP 4, A2 (ARM A WITH A CORRECTED FILTER), DONE. Marks: evidence/s2/arm-a2/MARKS.md. No model run: the new filter ran on the saved output of arm A.
- When `returns` and `fails` have the same call, `returns` stays and `fails` goes. Two different `returns` values still remove all.
- Same 6 issues: precision 4 of 11, recall 4 of 12, useful 2 of 11, legal 6 of 6 (arm A: 2 of 8, 2 of 12, 0 of 8, 5 of 5). A development number: the rule was made on these issues.

STEP 4, ARM C, DONE 2026-12-24 (staged, not committed; all 6 runs used; no test issue run). evidence/s2/arm-c: MARKS.md, CAUSES.md, useful/USEFUL.md.
- Filter of arm A: precision 2 of 11, recall 2 of 12, useful 0 of 11, legal 6 of 6. Filter A2: 4 of 14, 4 of 12, 3 of 14, 6 of 6.
- Arm C found the same number of expected laws as A and A2, and gave 3 more laws that match no expected law. One judgement call (J1) makes the A2 numbers 5 of 14 and 5 of 12.
- Of the 8 expected laws missed with A2, 5 are not in the candidate lists (rust-decimal E1 to E5), and 3 are selection (geo, quick-xml, wkt E1).
  The lists of A and C are the same, 6 of 6. For geo, the added text did not show the needed function (cut by the count limit).
- 9 laws are not evaluable: 4 name a function that is not in the header, 3 have a `.unwrap()` call, 2 have the wrong kind (geo also has no receiver).
- With 8 issues, a difference is a reason for a test, not a result. These runs have 6 issues, n = 1 each. Arm A ran below load 4.00, arm C below 8.00.
- NEXT = S4-B-PROMPT.md. It starts with USER decisions. The USER set the load limit of arm B to 8.00 on 2026-12-24.

STEP 4, A3 (ARM A WITH A CORRECTED EXTRACTOR) AND ARM B, 2026-12-24 (not committed; no test issue run). Marks: evidence/s2/arm-a3/MARKS.md, evidence/s2/arm-b/MARKS.md.
- A3, 6 issues, all below load 4.00. Filter of arm A: precision 4 of 11, recall 4 of 12. Filter A2: 6 of 13, 6 of 12. With the strict reading of one
  judgement call (K1): 3 of 11, 3 of 12, 5 of 13, 5 of 12. Arm A for comparison: 2 of 8, 2 of 12; A2: 4 of 11, 4 of 12.
- ron: report separately. Its A3 request also has no never_panics and no round_trip. image: same request and same claims as arm A (control).
- With A2, 6 laws are not found: 3 are not in the lists (rust-decimal E2 to E4, the cap of 40), 3 are in the lists and not selected (rust-decimal E1, quick-xml, wkt E1).
- Arm B = A3 + ranking, k = 3, below load 8.00. 5 of 6 issues ran. The answers are byte-equal to A3 in all 5. wkt has NO run: the load guard stopped it four times.
  The lists became only a little shorter, so this says little about a stronger ranking.
- With 8 issues, a difference is a reason for a test, not a result. These runs have 6 issues (A3) and 5 (B), n = 1 each.
- Useful rate, measured 2026-12-24 with 4096 MiB for each rustc and `-j 1`. A3: filter of arm A 4 of 11, filter A2 6 of 13 (K1 as extra: 3 of 11, 5 of 13).
  Arm A 0 of 8, A2 2 of 11, arm C 0 of 11 and 3 of 14. All 6 positive controls passed. No build had a time limit or was stopped.
- Arm B, 5 issues without wkt: 2 of 8 and 4 of 10, the results of A3 (same laws, not built again).
  NEXT = S4-B-RESUME5-PROMPT.md (wkt for arm B, only below load 10.00), then S4-D-PROMPT.md.

STEP 3 WORK LIST, the Rust adapter, with the 6 new development issues only:
1. Get each repo at the parent and fix SHA (fetch first, then offline; D2 limits). Write the import header for each issue from the
   parent revision, before a model run on that issue. Save the headers for the 20 test issues before the first test run.
2. Write the adapter (errand-lang, laws first) from a law to one Rust test, as in "Step 3" below.
3. Control without a model: the 12 development expectations through the adapter on parent and fix. Expect fail, then pass. A
   different result is an error in the adapter, the header or the expected law. Find which one, and do not edit the expected file.
4. A `returns` law with an `Err` value and a `fails` law for the same call must have the same outcome.
Then step 4. The extractor can change on the 8 development issues only.

STEP 1 WORK LIST (done, kept for the rules):
1. Check each quote against group-a.txt to group-d.txt. Reject a candidate if its quote is not there or if the text does not state the
   behaviour. Decide the marked risks from the issue text only (petgraph#974 and quick-xml#1074 show the fix in one line).
2. At most 2 for each repo: jiff has 3 (2 law, 1 no-law). Fill a gap from the reserves, in the order of the shortlist.
3. Split by this rule, set before any model run: sort the accepted law candidates by fix SHA (from CHUNK.jsonl), ascending. The first 6 are
   development issues; with bytesize #212 and the synthetic issue they are the 8 of D1. The next 20 are test issues. Sort the no-law
   candidates in the same way; the first 4 are test issues. The remainder are reserves.
4. Save the list with URL, parent SHA and fix SHA, and the rejects with reasons. Then step 2, the expected laws from the issue text only,
   before any model run on them and before the fix diff is opened.

"bare" shows that the model finds the right values in the S1 prompt, and that the value goes wrong when the grammar is on.
Without the grammar it also added 3 claims that are not implied (lines 14, 16, 20), and its fields do not match the schema.
Wall time: `runs r1` was over 240 s. The `bare` run overlapped it, so do not read this as a model time.

## USER decisions (ruled, see "S2 progress")
- D1. Number of issues. Proposal: 8 for development and 24 for the test. With 24 pairs, only a large difference
  between two arms is visible. Report counts and intervals, not only percentages.
- D2. Permission to download the crates at the pinned revisions, and to build and run their code on this machine.
  This is third-party code, and build scripts run at build time.
- D3. How the issue text arrives. In the sandbox, `gh` cannot read its config, and WebFetch does not return a
  body verbatim. Proposal: one errand script that the USER runs, which saves title, body, URL and SHA for a list.

## Step 1: select the issues
Selection rules, fixed before anyone reads model output:
- closed, with a merged fix in a linked PR or commit
- library crate, mostly pure function, expected behaviour stated in the text, no full patch in the body
- created after 2025-08-01, because the model is a 2507 release and can remember older issues
- at most 2 issues for each repo
- include 4 test issues that state NO checkable law (performance, build, documentation), to measure abstention
Save the list with URL, parent SHA and fix SHA. Record each rejected issue and the reason.
bytesize #212 and the synthetic issue are development issues. They are never test issues.

## Step 2: write the expected laws
For each issue, write the laws a careful reader expects, from the issue text only. Do this before a model run on
that issue, and before anyone opens the fix diff. Do not edit them after. Each law has a kind and a cited line.

## Step 3: Rust adapter
Values are Rust source text, and text equality is not Rust equality. The adapter writes one Rust test for each law:
- Returns: compare the call with the value by `==`
- Fails: `is_err()` or `is_none()`. S1 merges Err and None, so record which one applied.
- NeverPanics: `catch_unwind` around the call
- Coincide: compare the two calls. RoundTrip: apply `first`, then `then`, and compare with the input.
Imports are the main confounder. Write one import header by hand for each issue before the runs, and use the same
header for all arms. A law whose test does not compile is "not evaluable". Count it separately, never as a pass.
Build with cargocho, `-j 2`, one crate at a time, 4 GB limit.

Outcome for each law:
| parent | fix  | meaning |
|--------|------|---------|
| fails  | pass | useful: it detects this bug |
| pass   | pass | true, but it does not detect this bug |
| fails  | fails| wrong, or the fix did not adopt it: read the issue again |
| pass   | fails| wrong: probably the buggy value was taken as expected |

## Step 4: arms
All arms use the same issues, model blob, temperature 0 and seed 1. Pin the digest of each model in the output.
- A. issue-laws from S1, no embedding
- B. A + rank candidates against each issue line, and keep the top k for the enums
- C. A + retrieve signatures and doc comments from the PARENT revision (never from the fix)
- D. A + nearest worked examples from a small hand-written set with no evaluation issue in it
- E. baseline: the same model writes repair-lang text directly, with the prelude in the prompt
Compare B, C and D with A one at a time. Do not combine them before each has its own result.
Never use similarity to decide that an issue implies a law.

nomic-embed-text has a manifest in Ollama, but it was not run for this project. Probe it first: offline, CPU,
no server. Check its model card for the required query and document prefixes.

Tune prompts, k and the extractor on the 8 development issues only. Then freeze them, save their hashes, and run
the 24 test issues one time. If a defect makes a second run necessary, report both runs.

## Step 5: measure
Report these separately, for each arm:
- legal rate: output accepted by `langc check` (arms A to D must be 100 percent by design; arm E is the question)
- precision: emitted laws that the issue implies. Label them blind: shuffle the laws of all arms, hide the arm,
  and label implied, not implied or unclear, with the quoted line.
- recall against the expected laws of step 2
- useful rate from the table in step 3, and the not-evaluable count
- abstention: correct empty results on the 4 issues with no law, and wrong empty results on the others
- errors by kind: reversed direction, buggy value as expected, wrong line, duplicate, lost value
- run time for each issue
Keep an embedding use only if it improves precision or recall over A on the test issues.
Expect low coverage on application repos: repair-lang M5 (docs/M5.md) resolved 0 of 100 Telcoin issues.

## Limits to state in the report
- Fails merges Err and None. Performance, async order, UI, build failures and side effects are out of scope.
- The same model family (Claude) wrote the extractor, the expected laws and the labels. A sample checked by the
  USER is the only independent label.
- The extractor design was written after its author saw quotes from bytesize #212.

## Traps from S1
- Hooks: `wf-builder` is stopped after 12 messages with tool calls. Give it one narrow part, and ask for HANDOFF.md
  by message 10. `web-fetch` is denied (no pinned effort).
- errand-lang: `check --json` shows one diagnostic at a time. A list literal parses only in argument position.
  There is no `let`. A search of errand-lang/src reaches the 60 s limit; read SPEC.md lines 365 to 546 in parts.
- The Metal device is blocked in the sandbox, so `--device none` is necessary. Do not run two models at once.

## End of S2
Write the report, update the memory topic project-issue-laws.md, and write S3-PROMPT.md only if a next step exists.

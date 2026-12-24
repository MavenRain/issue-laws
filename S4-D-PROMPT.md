# issue-laws S2, step 4: arm D (nearest worked examples)

Written 2026-12-24, after A3 and arm B. W = /Users/oobi/Documents/issue-laws-work.
Read first: this file, "S2 progress" and "Step 4: arms" in `S2-PROMPT.md`, `evidence/s2/arm-a3/MARKS.md`, `evidence/s2/arm-b/MARKS.md`.

GOAL: measure if a few worked examples in the prompt improve the selection of claims. The examples are the nearest ones, by embedding, from a
small hand-written set with no evaluation issue in it. Development issues only (6 runs). No test issue.

## STEP 0: USER decisions, ask before any work
1. **Base of arm D.** Proposal: A3 (corrected extractor), because arm A has known gaps in its lists. Then compare D with A3 only.
2. **Go for the model runs of arm D**: 6 development issues, one run each. No run before this go.
3. **Load limit of arm D.** Arms A and A3 ran below 4.00, B and C below 8.00. The arm B limit does not apply to arm D by itself.
4. **Control for "nearest".** With examples, two things change: there are examples, and they are the nearest ones. A second set of 6 runs with the
   same fixed examples for all issues separates the two. Proposal: only if arm D is better than its base.
5. **Cap of 40.** The cap on each list removes the only equal values for rust-decimal E2, E3 and E4 (43 values, 40 kept). A larger cap is a rule
   change after the issue was seen, and it needs a new baseline. Proposal: do not change it for arm D, and name it in the report.
6. **`"[skip-disk]"`** for arm D, or not. The approval for arm B does not apply here. It was for scripts, not for Rust builds.

### ANSWERED by the USER, 2026-12-24 (do not ask again)
1. Base = A3. Compare D with A3 only.
2. Go for 6 model runs, one for each development issue.
3. Load limit of arm D: below 10.00. No build and no check during a run.
4. The control with fixed examples only if D is better than A3. It needs 6 more runs: ask for a go then.
5. The cap of 40 stays. The report names it as the reason for rust-decimal E2, E3 and E4.
6. No `"[skip-disk]"` marker for arm D. If the disk hook stops a command, stop and tell the USER.
Order: arm D first, wkt of arm B later (`S4-B-RESUME5-PROMPT.md`), when the load is below 10.00 and no build or check is active.

### Set before any work on the examples (main session, 2026-12-24)
- 12 examples in the set: 2 for each of the 5 kinds, and 2 with no law. The 3 nearest go in a prompt.
  Reason for 3: one or two examples can all have the same kind, and S1 run R2 showed that more prompt text can make the result worse. At most 1200 bytes for each example.
- The examples have no backslash, because `modelCmd` has no `--no-escape`.
- If the block of examples is removed from a prompt of D, the prompt of A3 must be left, byte for byte.
- Text for the embedding, one vector for each text (set before a length or a score was seen): the longest run of whole lines from the start of the text
  that has at most 1900 characters. The same rule for the 6 issues and the 12 examples. If line 1 alone is longer, use its first 1900 characters.
  Reason: arm B refuses a message of more than 2000 characters, prefix included. The report says which issues were cut.

## State at the start
- A3: all 6 runs done. Filter of arm A: precision 4 of 11, recall 4 of 12. A2: 6 of 13, 6 of 12. With the strict reading of K1: 3 of 11, 3 of 12, 5 of 13, 5 of 12.
- Arm B (A3 + ranking, k = 3): 5 of 6 issues ran, and the answers are byte-equal to A3. georust-wkt-169 has no run, because the load guard stopped it
  four times. Follow the run order above. Finish arm D first, then use `S4-B-RESUME5-PROMPT.md` for wkt.
- Useful rate of A3 and B: not measured on 2026-12-24. See `S4-B-RESUME2-PROMPT.md`.
- Causes with A2: 6 laws are not found in A3. 3 are not in the lists (cap), 3 are in the lists but the model did not select them
  (rust-decimal E1, quick-xml E1, wkt E1). Arm D can only help with the last 3, and with extra laws.

## Rules
- NO training of any kind. Frozen models only. Do not edit `expected/s2-expected.json`, do not print it or Read it (it also holds the 20 test issues):
  use the jq filter `expected` of `s4-c-causes.lang`. Do not commit or push.
- One model at a time, in the sandbox, `--device none`. No build and no check during a run. A run directory is used one time only.
- Never use similarity to decide that an issue implies a law. It selects examples, and nothing else.
- Do not change the outputs or evidence of the earlier arms. New results go in `out/s4-d` and `evidence/s2/arm-d`.
- Do not change a file named in `evidence/s2/arm-a3/FROZEN.txt` or `evidence/s2/arm-b/FROZEN.txt`.
- Third-party code: sandbox only, offline, cargocho `-j 2`, one crate at a time, 4 GB limit.
- New scripts in errand-lang only. Laws first, RED then GREEN. Most precise types, `Path` outermost. Bash: only `langc run` or `errgrep`, one call, no chain.
- Put these limits in each subagent prompt, with "(7 findings max, 56 agents max)".

## STEP 1: the examples
1. Write the set by hand: made-up crates, made-up issue texts, and the correct claims for each. It must have each kind (returns, fails, never_panics,
   same_as, round_trip), and at least one example with no law.
2. No example may use a text, crate or function of the 34 accepted issues, bytesize #212 or the synthetic issue. Check this with a program that compares the
   texts and prints only counts and example names, never the text of a test issue.
3. Do not write an example that has the same defect as a development issue (for example a trailing text after a valid parse, or a letter case in a name).
   That would put the answer in the prompt. Record who wrote the set and what that person had seen: the author of this file knows all 6 development answers.
4. Freeze the set and its SHA256 before the first run.

## STEP 2: the request
- The examples go in the prompt, in the form of the real answer. The schema and the lists stay those of the base, byte for byte. `compare` must show that
  only the prompt is different.
- Number of examples: set it before the runs, with a reason (prompt length and run time). Do not tune it on model output.
- Prefixes and program for the embedding: as in arm B (`s4-b-embed.lang`, probe 6 of 6). Runner to copy: `s4-b-run*.lang`.
- Caution: in S1 work, more text in the prompt (run R2, the value list) made both issues worse. A worse result is a possible result here.
- `freeze`, `prepare`, `dry`, `compare` and the stop controls first. Then the 6 runs.

## STEP 3: score
- Extend `s4-ab-*.lang` with an arm for D. Do not use `s4-c-gate.lang`: it decodes with the old lists and can lose claims.
- Marks in the format of `evidence/s2/arm-a3/MARKS.md`, with K1 and K2 read in the same way. Then causes, then the useful rate.
- Compare D with its base, each filter with the same filter. Do not combine D with B or C.
- Say: "With 8 issues, a difference is a reason for a test, not a result." These runs have 6 issues, n = 1.

## STEP 4: close
Update the topic `project-issue-laws.md` and its `MEMORY.md` line, and "S2 progress" in `S2-PROMPT.md`. Write the next prompt: the freeze and the test issues
(step 4 and 5 of `S2-PROMPT.md`), which also needs a USER go and the check of backslashes in the 20 test texts (`--no-escape`). Stage, no commit, no push.

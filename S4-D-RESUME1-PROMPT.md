# issue-laws S2, arm D, resume 1: the rules, the embedding step, the runner, then 6 runs

Written 2026-12-24. W = /Users/oobi/Documents/issue-laws-work. L = /Users/oobi/Documents/errand-lang/build/langc.
Read first: this file, then `S4-D-PROMPT.md` (its ANSWERED part, "Set before any work", Rules, STEP 2 to 4). Do not ask the STEP 0 questions again.
Read a pattern file only for a definition that you need.

## State
| part | files | state |
|---|---|---|
| Examples | `evidence/s2/arm-d/examples/` (12 x issue.md + answer.json, ORDER.txt) | FROZEN, all checks pass: `evidence/s2/arm-d/SET-FREEZE.md` |
| Checker of the set | `s4-d-set-rules.lang`, `s4-d-set-laws.lang`, `s4-d-set-check.lang` | see "Checker" at the end of this file |
| Rules | `s4-d-rules.lang`, `s4-d-rules-laws.lang`, `s4-d-gate.lang`, `s4-d-real-set.lang` | BUILT and checked on 2026-12-24. See "Rules" at the end of this file: the names that you need are there, do not read the rules file again |
| Embedding step | `s4-d-near.lang` | NOT WRITTEN, no draft |
| Runner | `s4-d-run.lang` and its laws | NOT WRITTEN. Pattern: `s4-b-run.lang` |
| Model runs, embedding runs | `out/s4-d`, `evidence/s2/arm-d/near` | NONE |

## Facts, so that no builder reads the code again
- `sanitize` only puts a space in `<|`, `|>`, `<think`, `<tool_call`, `<tool_response`. It removes no line. `numbered` (`issue-laws.lang`) takes `textLines` and numbers from 1.
- `promptA3` = system turn, then `<|im_end|>\n<|im_start|>user\n`, `numbered s`, `<|im_end|>\n<|im_start|>assistant\n`. The block goes directly after the user mark, before `1: `.
- `modelCmd`: `-c 8192 -n 900 --temp 0 --seed 1 --device none`, no `--no-escape`. Thus prompt tokens + 900 must be below 8192: `dry` must show the size of the 6 prompts, and a prompt that is too long is a STOP for the main session, not a cut.
- The other facts (load wait with its own limit 10.00, fake backend for `dry`, `newDir`, budgets, the 4 faults) are in `S4-D-RULES-BUILDER1-HANDOFF.md`.
- An A3 prompt with a backslash goes through `promptD` with no change, because D must have the same issue part as A3. The runner reports which of the 6 issues has a backslash and repairs nothing.
- Sizes: the block of 3 examples has 2156 to 2843 bytes in the 4 selections of `rules-real-set.txt`. A3 prompts: ron 1705, geo 2049, rust-decimal 2990 bytes. The other 3 were not looked at. `dry` must show all 6 D prompts.
- `{"claims":[]}` is a legal answer. `decodeClaims` drops a bad claim with no error. `answer.json` ends with a newline: trim it in the block.

## Work
1. Rules: DONE, see "Rules".
2. START HERE. Embedding step: one builder, `embed` and `dry`. It runs `dry` only. Put the facts and the design INLINE in its prompt (this file, "Set before any work" of `S4-D-PROMPT.md`). RED first, then the real bodies, GREEN, with records in `evidence/s2/arm-d/`.
3. Runner: a third builder. Copy `s4-b-run.lang` and change only the arm: `freeze`, `prepare`, `dry`, `compare`, the stop controls, `runs`. Limit 10.00 for all 6 issues, 900 s each. `compare` must show that the schema is equal to A3 and that the prompt without the block is equal to A3.
4. Main session: `embed`, `freeze`, `prepare`, `dry`, `compare`. Then look at the 3 selected examples for each issue, and record them. Do not change the set or the number 3 after that.
5. Main session: `runs`, in the background, only when the load is below 10.00 and no build or check is active. Look at the processes first (`ps` needs a run outside the sandbox; print only pid, cpu, time and the command name with `comm`, never `command`: on 2026-12-24 `command` showed a login code of a game).
6. STEP 3 and STEP 4 of `S4-D-PROMPT.md`. If D is better than A3, ask the USER for a go for the control (6 runs with the same fixed examples).
7. wkt of arm B: `S4-B-RESUME5-PROMPT.md`, when the machine is quiet. Not one of the two model programs at the same time.

## Traps
- Two builders of 2026-12-24 used their whole budget to read pattern files and wrote no code. The hook `[sub-budget]` stops a builder at about 6 or 7 Bash calls or 110k tokens, and it then denies Write too. Say in the prompt: write the first file by step 3.
- One file pair for each builder. Name the hand-off file in the prompt, not `HANDOFF.md`.
- Load on 2026-12-24: 42 at 09:35, 92 at 09:43 (a game, a test of another session, an Ollama server of another session). Do not stop programs of others.

No commit, no push. Stage at the end. Limits for each agent prompt: "(7 findings max, 56 agents max)".

## Open for the USER
- The points in "Tell the USER (open)" of `S4-B-RESUME5-PROMPT.md` are still open.

## Checker
DONE 2026-12-24. `L run W/s4-d-set-check.lang red` and `check` both give RESULT: PASS (exit 0). The set is FROZEN: `evidence/s2/arm-d/SET-FREEZE.md` (hashes, author, checks, what was not checked). Do not change an example.
The builder of the checker stopped before it was complete (weekly limit of the account). The main session read its three files and completed them. No independent review was made.

## Rules
DONE 2026-12-24 by a builder (`S4-D-RULES-HANDOFF.md`). The main session read the rules and the laws and made these checks. All records are in `evidence/s2/arm-d/`.
- The check of `s4-d-rules-laws.lang` typed all 898 definitions, including the 19 prompt laws (`red-rules.json`, `green-rules.json`).
- `L run W/s4-d-gate.lang gate` passed. Each of 28 wrong bodies failed at the expected law, including the one that admits model control tags. The unchanged file passed (`rules-mutants.txt`, `red-gate.json`, `green-gate.json`). Use the gate in W. The copy in `drafts/` is historical.
- `L run W/s4-d-real-set.lang real`: 4 prompts with all 12 real examples and the made-up issue `demo`. `withoutBlock` gives the A3 prompt back each time, byte for byte (`rules-real-set.txt`).
- NOT checked: a real issue, the length of a D prompt in tokens, spaces at the end of a line in `numbered`. No independent review was made.

Names for the next two builders, all from `s4-d-rules.lang` (`s4-d-real-set.lang` shows how to use them with the files on disk):
- `orderOf : OrderText -> Option OrderList`: exactly 12 different names with no space.
- `nearText : IssueText -> EmbedText`: the rule of 1900 characters, the same function for issues and examples. An empty line 1 before a line 2 over the limit gives the empty text. The embedding of arm B refuses a blank text: that is a STOP, not a repair.
- `nearest : OrderList -> Scores -> Nearest`, with `Scores = List (Prod ExampleName Similarity)` and `Nearest = Sum NearFault ShotNames`. Faults: `fewExamples`, `missingScore`, `doubleName`, `strangeName`. `ShotNames` goes from far to near: the nearest name is the last one. A tie follows ORDER.txt.
- `examplesFor : List Example -> ShotNames -> Option ShotExamples`. The examples from disk: `loaded examplesDir order` of `s4-d-set-check.lang`.
- `promptD : Prompt -> ShotExamples -> Built`, with `Built = Sum PromptFault Prompt`. Faults: `noPlace`, `markInside`, `backslashInside`. An example is not sanitized: a mark in it gives `markInside`.
- `withoutBlock : Prompt -> Option Prompt`, for `compare`.
- `isQuietD : UptimeText -> Bool`: true only below 10.00. A load that cannot be read is not quiet.

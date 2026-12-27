# Repair of `dropWords`: complete (round 3, 2026-12-26)

W = /Users/oobi/Documents/issue-laws-work
P = /private/tmp/claude-501/s/150200000714/scratchpad/drop (scratch of round 2: scripts, copies, results of `repair-mutate`)
Q = /private/tmp/claude-501/s/150200000714/scratchpad/drop3 (scratch of round 3: `compare.lang`, `depth-drop.lang`, `depth-control.lang`, `importers.lang`)

Round 3 changed no source file. It did the comparisons that the checker could not finish (section 3), found the cause of `EVAL_DEPTH` (section 2), and did the tests, the checks and one `repair-mutate` run again (sections 5 and 6).

## State

- Changed: only `W/s5-fetch-rules.lang` (9 lines added, 1 removed). It is not staged. New SHA-256: `87194756d90d6d5b17da889af80c23010f0e7f7b682581f87a034fa321cdeb7d`.
- FROZEN.sha256 and RUNNER.sha256 have no line with `s5-fetch` or `s5-cargo-fetch` (search of both files).
- `W/out/s5-test` did not exist at the start of each script, the last one included.
- The tests made new directories in `W/out/s5-fetch`: `test-drop1` (round 2) and `test-drop3` (round 3). The checker used the label `verify-drop1`.

## 1. The fault, measured

One run for each cell. `user` and `real` are seconds from `/usr/bin/time -l`. Each run drops 8 words.

| words | old, run | old, check of a law | new, run | new, check of a law |
|---|---|---|---|---|
| 15 | user 0.06, real 0.12 | user 0.07, real 0.16 | user 0.03, real 0.09 | user 0.02, real 0.04 |
| 20 | user 1.09, real 3.52 | arena limit, real 5.29 | user 0.03, real 0.06 | user 0.02, real 0.04 |
| 25 | `RUN_OOM`, real 7.74 | arena limit, real 5.22 | user 0.03, real 0.06 | user 0.02, real 0.05 |
| 40 | not measured | arena limit (see 2) | user 0.03, real 0.08 | user 0.02, real 0.06 |

- The old form does not only get slow: at 25 words the program stops with `RUN_OOM: main: the arena limit is reached`. A line of 25 words is a path with 16 spaces.
- In the sandbox `time` itself ends with exit 1 (`sysctl kern.clockrate: Operation not permitted`). The verdicts in the table come from the output of `langc`, not from that exit code.

## 2. The laws, and the refusal

- `lawDropWords`, directly below `dropWords`: three words with n = -1, 0, 1, 2, 3, 4, and no words with n = -1, 0, 1. One `Path (Prod (List (List Text)) (List (List Text)))`.
- `lawLongLine`, below `row`: a line of 40 words (8 fields and a name with 31 spaces). One `Path (Prod WordCount EntryName)`.
- errand-lang has no newtype, so `WordCount` is a named Int, as the other domain types of the file. A word has the type `Text`, as in the type of `dropWords`.

The laws with the old definition, in the copy `P/rules-law-first.lang` (W had no refused state, because another builder imports this file):

```
langc: OOM: lawLongLine: .../rules-law-first.lang:111:1: the arena limit is reached
```

`lawDropWords` passes with the old definition too. This is correct: the old form used too much work, but its result was right. So only `lawLongLine` was refused before the repair.

The largest law (round 3). A law about `dropWords` with 200, 400 and 600 words passes. With 1000 words the check stops: `EVAL_DEPTH: the evaluation nests deeper than 2000 levels`. The cause is not `dropWords`: a plain fold with a function as result (`keepAll` in `Q/depth-control.lang`, no `dropWords` in the file) also passes with 600 words and stops with 1000. The list of 1000 words alone passes. This is a limit of the check. The checker of round 2 ran 1000 words from the command line with no stop.

## 3. The change

```
fold (fun (x : Text) (rest : Int -> List Text) (n : Int) => listAppend (boolIf (intLt 0 n) (names []) (names [x])) (rest (intSub n 1))) (fun (_ : Int) => names []) xs
```

`rest` is called one time for each word. The type and the callers are the same as before. `langc check` and `langc fmt --check` pass, and the file is byte for byte the same as the checked copy `P/rules-repaired.lang`.

Old against new (round 3). `Q/compare.lang` runs the text of HEAD (`git show`) and the file in W on the same inputs in one program.

| inputs | result |
|---|---|
| `dropWords`: 0 to 10 words, each with 21 values of n from -2^63 to 2^63-1 | 0 different of 231 |
| control: the old form against a form that drops one word too few | 55 different of 231 |
| `linkVerdict` and `nameInLine`: 34 lines made with `row` (files, directories, symbolic and hard links, spaces, two arrows, no target) | 34 same of 34 |
| `linkVerdict` and `nameInLine`: 9 raw lines (empty, short, one space between fields) | 9 same of 9 |

The 43 lines give three of the possible verdicts: accepted, outsideLink and unclearLink. Five long lines (a name with 32 words) ran with the new form only, because the old form cannot end there. Their verdicts are right: a file, a good and a bad symbolic link, a good and a bad hard link.

## 4. The same form in the four files

No second case. This part is a search and reading, not a measurement.

- The search for a fold with a function as result finds only `dropWords` by its written type. Two more folds have it through a named type, in s5-cargo-fetch.lang.
- `lookAt` calls `rest` one time, in the continuation of `scriptBind`.
- `oneCrate` gives `rest` to `fetchOne`, which has it in more than one strict value of `tried`. Each call builds one `scriptBind` with a closure and stops there, so the work for each crate is constant and does not double.

## 5. Tests

- `W/s5-fetch-test.lang`, entry `main`, labels `drop1` and `drop3`: 36 `pass`, 0 `FAIL`, exit 0 each time. The `FAULT` and `REFUSED` lines in the output are the wanted messages of the refusal tests.
- `mcp__langc__check`, all done again in round 3: 19 of 19 files pass. These are s5-fetch-rules.lang, its 10 importers in W, 5 tools in flows/s5-check/tools and 3 tools in flows/s5-headers/tools. Round 2 said 20 files and 11 importers. The search gives 11 lines, but two of them are for s5-compile.lang.
- The new files W/s5-useful*.lang do not import s5-fetch-rules.lang directly, so they are not in this list.
- Not checked: the 9 old copies in flows/s5-check/before, before2 and before3.
- Not run: the tests of s5-cargo-fetch, s5-compile and s5-headers. Their files only passed the check.

## 6. `repair-mutate` for `dropWords`

Method of s7-mutate-copy.lang: copies with relative imports. 4 sites, 7 mutants in each run.

| laws | exit | result |
|---|---|---|
| lawDropWords, lawLongLine, lawLinks, lawArchive | 0 | 7 killed, 0 survived |
| lawDropWords | 0 | 7 killed, 0 survived |
| lawLongLine | 2 | incomplete, 7 unresolved: not a pass |
| lawLongLine, in a copy without `lawDropWords` | 0 | 7 killed, 0 survived |

- Round 3 did the first row again with a new copy (`Q/mut-mutate-flat`): exit 0, `all-killed`, 7 killed, 0 survived, 0 unresolved. The other rows are from round 2 only.
- The exit 2 has a known cause: `lawDropWords` is earlier in the file and refuses each mutant first, so the tool reports `unrelated-refusal`. Without that law, `lawLongLine` kills all 7 itself.
- In the first run `lawDropWords` made each kill. `lawLinks` and `lawArchive` were not tested alone, so nothing is known about what they kill.
- No survivor, so no case was added.
- The mutants change comparisons, numbers and arithmetic. None of them brings back the double call of `rest`. The evidence for that is the refusal of `lawLongLine` with the old definition.

## Not done

- No `git add`, no commit, no review of the change.
- `unpack` and `unpackAt` were not run on the real archives, and no fix archive was opened.

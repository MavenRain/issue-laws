# Hand-off: merge of the 19 import headers (round 4: all tests pass, no stub is left)

W = /Users/oobi/Documents/issue-laws-work
S = /private/tmp/claude-501/s/293635483594/scratchpad (scratch, can be gone)

## State

| What | Result (12-26) |
|---|---|
| The three `W/s5-headers*.lang` files of this job | `check` exit 0 in round 3. Not edited in round 4. No stub is left. |
| Test entry `writeTests` | round 4: exit 0, 33 `pass`, 0 `FAIL` |
| Test entry `checkTests` | round 4: exit 0, 41 `pass`, 0 `FAIL` |
| Entry `check` on W | round 4: exit 0, 19 lines `OK`, no fault in the set. The new join rule finds nothing in the real parts. |
| `merge` and `freeze` on W | NOT started. Nothing is staged or committed. |

## Next steps for the main session (in this order)

1. The full `shasum -a 256 -c` of FROZEN.sha256 and RUNNER.sha256 (see the last row of the next table).
2. Entry `check` of `W/s5-headers.lang` again, if a part changed.
3. Entry `merge`. It writes `W/headers/s2-test.json` and prints the SHA256. It can run again before the freeze.
4. Entry `freeze`, one time. It writes `W/evidence/s2/test/HEADERS.sha256`.

To run the tests again: entries `writeTests ROOT` and `checkTests ROOT`, each with a new absolute ROOT below $TMPDIR and `timeout_seconds` 600. `main ROOT` runs both halves and can go over 600 s.

## What the checker found, and the repair

| Finding | Repair | Proof |
|---|---|---|
| The two paths are probed one time, before the check | `writtenLast` in s5-headers.lang probes both again just before each write; `merge` and `freeze` use it | the 5 tests of the last look pass (entry `lateWrite ROOT`) |
| `["a@","b"]` is cut at a wrong place by s3-run.lang | fault `cutsWrong PLACE`: each list is joined and split as in s3-run.lang and must be the same after it. Lists: cases, the three parts of a function, inputs, functions. `imports` and `patch`: the newline must come back | `lawCuts` passes; 5 changed texts and 1 harmless text in the tests pass |
| Two JSON values in one file | `jsonDecode` refuses them: `badJson` | `lawOneValue` and the test `two-values` pass |
| Nothing counts the merged list | `mergedAct`: the number of values is the number of checked parts, and each id is there; else `REFUSED: the merged list does not have each id one time` | `lawMerged` passes. No test through an entry reaches this refusal |
| Did a file in FROZEN.sha256 or RUNNER.sha256 change? | `shasum -a 256 -c` again in round 4: FROZEN 43 of 43 OK, RUNNER 41 of 41 OK | Only lines with `.lang`, `/langc` or `/bin/jq` were hashed. 39 lines of FROZEN and 48 of RUNNER were NOT opened (rule: do not open W/expected, W/crates or a model output). The main session must do the full check before `freeze` |

Not asked for, but a result of the new rule: an empty text in `inputs` is a fault, because s3-run.lang drops it (`filter` in `entryFrom`). The main session can decide that this is a note only.
A text that has a whole separator gives only its own fault, not a second one for its list.

## Refusals that were seen (each law with its stub, then the pass)

| Law | Refusal with the stub | After the implementation |
|---|---|---|
| lawNames, lawSums, lawWrites, lawSet, lawFaults, lawLines, lawOutput (old texts), lawCheckState, lawSamePaths | PATH_END (rounds 1 and 2) | pass |
| lawCuts | PATH_END (round 3) | pass |
| lawMerged | PATH_END, seen only in round 4, after the implementation, on a scratch copy. Stub: `mergedAct` gives `mayWrite` | pass |
| lawOutput, the two new texts | PATH_END for each of the two, seen only in round 4, after the implementation, on scratch copies. Stub: `""` for the new arm in `markText` and in `refusalText` | pass |
| lawOneValue | no stub: it is a law about `decoded`, which was there before | pass |

## Mutants (`repair-mutate`, round 4, on scratch copies): INCOMPLETE

It refuses the absolute imports of the rules file, so the copies have relative imports (S/r4/proofs.lang).

| Definition, law | Result | Reading |
|---|---|---|
| freezeAct, lawWrites | exit 0, all killed (1 of 1) | - |
| mergeAct, lawWrites | exit 1, 2 killed, 1 survivor: `intEq n 0` to `intLe n 0` | equivalent: the count is a sum of list lengths, so it is never negative |
| cutFault, lawCuts | exit 2, 2 killed, 1 survivor, 1 unresolved | The output was cut, so the edit of the survivor was NOT seen. Unresolved: `boolOr` to `boolAnd` is refused by lawFaults (line 184), before lawCuts |
| readBack, lawCuts | exit 2, 1 survivor, 2 unresolved | survivor `intEq` to `intLe` with 0 is equivalent: a size is never negative. Unresolved: lawFaults refuses both first |
| mergedAct, lawMerged | exit 2, no mutant ran: "each --law must name a unique Path or PathP declaration" | Cause not known. Only one file in the copy defines it, and a new name for the law did not help |

Next, optional: `mcp__langc__run` program S/r4/proofs.lang, entry `brief`, args `[cutFault, "lawFaults,lawLines,lawCuts,lawOneValue"]`, then the same with `readBack` and `fnCuts`. It prints one line for each mutant. The entry passes `check`, but these three runs did not start (budget hook).

Times on a made-up root: `checkAt` 1.2 s, `mergeAt` 7.1 s, `freezeAt` 4.5 s.
The test roots S/r4-write and S/r4-check and the directory S/r4 remain on disk.

## Design (on disk)

- Entries `check`, `merge`, `freeze` on `work`, and `checkAt ROOT`, `mergeAt ROOT`, `freezeAt ROOT`. ROOT must be absolute. Budget 1000000000.
- `freshMerge`: probes with `/bin/test -e`, then `mergeAct` with 0 faults, then the check, then `mergeAct` with the fault count, then `jq -s 'sort_by(.id)'` with the checked bytes on stdin, then `mergedAct`.
- `freezeStep`: `freezeAct` on the saved list, the new merge and the line of shasum. `written` writes a file, reads it back and compares.
- Each part and each schema is read one time, with a cap of 1000000 bytes. A file over the cap counts as a file that cannot be read.
- A newline in all texts but `imports` and `patch` is a fault (decision of the main session).
- A path ends at a quote, a space, a bracket, a comma, a semicolon or a backslash (`pathEnds`), so `../fixtures` is no fault.

## Tests on disk

- `writeTests`: merge, order of the ids, merge again (same bytes), freeze, `shasum -c`, second freeze and later merge refused; freeze without a merge, with a changed list and after a changed part refused; both refused when out/s5-test exists or with a fault; the last look before a write.
- `checkTests`: a missing part, a missing schema, an extra file, 18 ids, an id two times, a ROOT that is not absolute, 4 changed texts that are no fault, 31 changed texts with a fault.

## Traps and open points

- `fun (..) => [oneText "name" f, ...]` is refused with PARSE_EXPECT ("expected '->' after a key"). Use `cons`.
- The name `Tally` is refused by the kernel. `law` is a reserved word.
- No named sum or record type is used, because the language has no declaration for them: faults are nested Sums with named constructors, and IssueId, Place, FnName, FileName and Mark are aliases of Text.
- `leavesOf` stops at depth 32. A schema name below that is reported as unknown.
- The time between the last look and the write is small, but it is not zero: `fsWrite` replaces a file that exists.

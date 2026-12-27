# HANDOFF-repair: PARTS 1 TO 4 DONE (round 5, 2026-12-26). The repair is ready for the main session.
W = /Users/oobi/Documents/issue-laws-work. S = /private/tmp/claude-501/s/465332834501/scratchpad.

CHANGED IN ALL ROUNDS (no old law, test or wanted value is changed)
- Rules: `placesOfSites`, `ownPlaces`, `usedPlaces`, `placeAt` with `listGet`; `foundFault`, `askAbout`, `resultByFull` (one `resultOf` in `askFor` and in `resultWith`); `distinctNamed`, `distinctKeys`; `unbuiltAmong`, `unbuiltClosures` (394 to 398).
- W/s5-compile.lang 53 to 58: `RunEnd`, `atEnd`, `leftBehind`, `runEndOf`, and `runBuild` with `either k stray (runEndOf r)`. NOT in the list of the task.
- Test file: `controlCases` (126 to 133), `bigCases` and entry `big`.
- ROUND 5, comments only: rules 537 to 538 (one line more, later lines moved by 1) and s5-compile.lang line 3. They now say that `timeout` sends TERM to its own group, that cargocho starts cargo in another group, and that cargocho passes the signal on. Source: C/HANDOFF-limit.md line 8.

TESTS OF ROUND 5 (each in a new root, made-up crates only)
```
big      5 pass, 0 fail   before the comment edits, and again after them (8 x 3 good and wrong; RED in round 1)
times   18 pass, 0 fail   S/times-r5.lang: `timeCases`, which holds the control of the time limit; before the comment edits
strays   6 pass, 0 fail   S/strays-r5.lang: `strayCases`, the output cap end of `runEndOf`
pairs    7 pass, 0 fail
repairs 16 pass, 0 fail
children 10 pass, 0 fail
```
Check: rules, s5-compile.lang and test file exit 0, after the last edit. No `target` directory is below S.

MEASURED (`search`, real / user seconds, rounds 3 and 4)
```
             round 3, last      round 4
3,3 good     YES 7.18/2.60      YES 5.60/2.64
6,3 good     OOM 12.57/5.30     YES 7.87/4.58
8,3 good     OOM 16.19/6.21     YES 7.60/5.64
8,3 wrong    OOM 25.04/11.99    YES 20.12/11.73
```

NOT DONE, NOT KNOWN
- MEASURED LATER by the main session (12-26), functions x inputs, program lines, made-up crates:
  - Good: 4 x 19 (3428 lines) and 12 x 3 (4508) fit. 19 x 3 (11123) gives RUN_OOM.
  - Wrong, one type error in each closure: 8 x 3 (2048) fits. 4 x 19 (3428) and 12 x 3 (4508) give RUN_DEPTH ("the evaluation nests deeper than 2000 levels"), exit 125, no result line.
  - Wrong with 1, 2 and 3 type errors in each closure (tools/s7-deep.lang): 6 x 3 (1178 lines) fits each time. 8 x 3 with 2 errors gives RUN_DEPTH.
  - The real headers, by `show` (tools/s7-sizes.lang): 16 to 1181 lines. The largest are statrs#463 (1181), croner#72 (989) and image#2918 (641).
  - So the real sizes fit in these tests. KNOWN LIMIT, not repaired: a header with many hundreds of compiler errors can still give RUN_DEPTH. Its definition was not found. It gives no result line, not a wrong one.
- The reader of the repair flow said INCOMPLETE. The main session compared the rest with `diff`: the test file has only added lines, and each changed line of the two script files is in a definition that the reader compared. `lawAskFor` differs only in white space.
- `main` of the test file on the repaired text, new root (main session, 12-26): 121 pass, 0 FAIL, EXIT 0, no `target` and no `RUNNING` left.
- `repair-mutate` (main session, 12-26):
  - The tool refuses W as it is (exit 2, "cannot freeze Errand imports"), because the imports are absolute paths. It accepts a scratch copy in which only the import lines are changed to relative paths (`import "s2-select.lang"`). The definitions and the laws are the same.
  - `unbuiltAmong` with `lawUnbuiltAmong`: exit 0, all-killed, but there was only 1 site.
  - NOT COVERED: `askAbout`, `foundFault`, `resultByFull`, `distinctNamed`, `distinctKeys`, `placesOfSites`, `askFor`. Exit 2, "no supported mutation in the selected scope". This is not a pass. No mutation by hand was done.
  - NOT IN THE RUN: `runEndOf` in s5-compile.lang (it has no law), and the changed definitions of the rules file that have no law of their own name.
- `runEndOf` has no law. Its case of procRun's own time limit was not run (the limit of `timeout` comes first and gives exit 124), and no case that shows its signal or cannotStart end was looked for.
- NOT run after the repair: `main` of the test file (`allRun`, `logCases`, `memoryCases`, `sccacheCases` and the short cases), because this task does not allow it.

NEXT (main session): run `main` of the test file in a new root, then measure a larger header, before `all` on W.

## Blame repair (12-26)
Three faults of the result line are repaired in s5-compile-rules.lang: a fault without a place after earlier places gets a remark (law only), each macro error that was not looked up is named by PATH:LINE, and an open quote or bracket gets the remark that the cause can be in an earlier place. askAbout and the number of builds do not change. blames 4/0, pairs 7/0, repairs 16/0, big 3/0 (pass/FAIL). Details: HANDOFF-blame.md, section "Builder 2b".

Arena stop, repaired before that: `afterFirst` called the rest in both values of a `boolIf`, so the work doubled for each part of the full text, and 40 parts reached the arena limit. It now calls the rest one time (`lawManyParts`). Details: HANDOFF-blame.md, sections "Arena stop" and "Builder 2a".

The ends of cargocho: the installed cargocho is the Kanon port. The proof is the table in HANDOFF-ends.md: a rustc that a signal stops gives exit 101 and no built file.

`repair-mutate` on a scratch copy with relative imports (S/mutate-2b/mutate.lang, results in S/mutate-2b/m.*.txt). Exit 0 = all killed, 1 = survivors, 2 = not covered, which is never a pass.

| Definition | Laws | Exit | Sites | Killed / attempted |
|---|---|---|---|---|
| `afterFirst` | lawManyParts | 1 | 4 | 4 / 6 |
| `afterFirst` | lawManyParts, lawUsedAt, lawInstantiatedAt, lawResultByFull, lawResultWith, lawNotLookedUp, lawResultAfter | 1 | 4 | 4 / 6 (the same two survivors) |
| `usedAt` | lawUsedAt, lawInstantiatedAt, lawResultByFull, lawResultWith, lawNotLookedUp | 0 | 1 | 1 / 1 |
| `isRemark` | lawPlaced, lawNextRemark | 0 | 5 | 5 / 5 |
| `locatorOf` | lawLocators | 0 | 1 | 1 / 1 |
| `isAround` | lawEarlierCause, lawResults | 2 | 5 | 0 / 5 (1 survived, 4 unresolved: another law, lawLines, refused them) |
| `isAround` | lawLines, lawFewerLines, lawEarlierCause, lawResults | 1 | 5 | 4 / 5 |
| `isAround`, scratch copy with the proposed law | lawLines, lawIsAround | 0 | 5 | 5 / 5 |

- Exit 2, "no supported mutation in the selected scope" (no site, so NOT COVERED): `nextOf` (lawNext, lawNextWithoutPlace, lawNextRemark), `faultWith` (lawNotLookedUp), `ownPlaces` (lawEarlierCause, lawResults, lawResultTexts), `orWithoutPlace`, `onlySame`, `placed`, `remarkText`, `placeText`, `sameEntry`, `locatorsOf`, `leftLocators`, `lookRemarks`, `faultAnd`, `openWords`, `openSites`, `openPlaces`, `placesIn`.
- Survivors of `afterFirst` (line 454), both EQUIVALENT: `intEq n 0` to `intLe n 0`, and `rest 1` to `rest 2`. The counter is inside the fold. It is 0 at the first part and the constant of `rest` at each later part, and only "is it 0" is used. So no input can show a difference, and no case is necessary.
- Survivor of `isAround` (line 151, column 371): the value for a remark, `false` to `true`. CASE NECESSARY: HANDOFF-blame.md, section "One type change", says "a remark gives false", and no law says it. By reading, the two callers (`markedLines`, `openPlaces`) get only places of program lines and never a remark, so the result line of today does not change. PROPOSAL, not in W (tested only in S/mutate-2b/m-law), below `notLookedUp`, `entryAt` and `isAround`:
```
def lawIsAround : Path (List Bool) (map isAround (headerPlaces [inImports, inCases 1, entryAt "g" 1 sameAsItself, aroundLine 4, withoutPlace, earlierCause, notLookedUp "/x/parent/src/lib.rs:3"])) [false, false, false, true, false, false, false] := refl
```
- Not done: the definitions with exit 2 have no mutation check. `repair-mutate` also has `--at BYTE --with ATOM` for explicit alternatives; it was not tried.

## Merge (12-26)
S = /private/tmp/claude-501/s/465332834501/scratchpad. "Main session" below marks a statement that was not seen in the source files of this section.

1. Depth repair. `firstLines` stopped with RUN_DEPTH: 1980 lines passed, 1990 lines stopped. After the repair, 6000 lines pass (600 errors of 10 lines). Law `lawFirstOfMany`. Also new: `lawAfterFirstOfMany`, `lawIsAround`. (S/depth-1226/RESULT.md)
2. Remark repair. An error that has no line in the program gives the remark `an error at PATH:LINE has no line in the program`. Laws seen refused first: `lawProgramless`, `lawResultByFull`, `lawNotLookedUp`, `lawResultWith`. (S/remark-1226/HANDOFF.md) Main session: three old wanted values changed. The source does not list them, and S/final-1226/W.diff has no removed line for them.
3. Hint line after a HEADER FAULT without the earlier-place remark. Present text: `NAME: the cause can also be a bracket or a quote that is not closed, at a place before the errors`. It is there because such a fault can still come from an open quote (S/mutate-merge/RESULT.md), and the remark of `openWords` can be missing (S/openwords-1226/HANDOFF.md). Law `lawHint`, with the three cases that the mutation check asked for: `inCases 1`, `aroundLine 4`, `withoutPlace`. The old text began `if the named place has no mistake`. (S/final-1226/W.diff)
4. Cap repair. Both output caps of a build are 2000000 bytes now (old law values: `pair 400000 100000`). Law `lawBuildCaps`. A case with 450 errors passes: HEADER FAULT, SIZE pass, WANTED pass (S/bigerr-1226/bigerr.lang, root-150b). The input of the over-cap test in 6c `strayCases` is larger (2048 warnings), what it wants is the same, 6 of 6 pass. (S/cap-1226/HANDOFF.md) Main session: before the repair, 450 errors gave `UNKNOWN: output over the cap` and stopped the run over all issues.
5. Mutation check (S/mutate-merge/RESULT.md). It ran on the text with the old hint wording.
   - All killed: `isAround` 5/5, `firstLocator` 2/2, `inProgramOnly` 2/2, `hintOf` 1/1, `callLine` 4/4. `isEarlierRemark` 2/3 and `isEarlier` 2/4, then 3/3 and 4/4 with the wider `lawHint`.
   - `firstLines` 7/7 (S/depth-1226/RESULT.md).
   - Not covered (exit 2, not a pass): `noProgramLine`, `notLookedUp`, `remarkText`, `programless`, `lookRemarks`, `faultWith`, `resultByFull`, `crateOrNot`, `hintText`, `screenLine`, `noHint`, `lookBefore`, `hintedLines`, `locatorLists`; `afterFirst` in the depth repair.
   - No law found: `ended`, `leftRunning`, `callRun`.
6. Known limits, not repaired.
   - `resultAfter` with `nextOf` stops with RUN_FUEL at 1000 different header errors (900 pass, budget of 20000000 steps), exit 125. (S/depth-1226/RESULT.md)
   - The remark of `openWords` can be missing when a quote is open. (S/openwords-1226/HANDOFF.md)
   - Main session: an error that only the first look shows gets no remark.
   - Main session: an open quote or bracket in cases block 1 can give a line that names a good block (crates 15 and 16 of `blames`).
   - Main session: a build with more than 2000000 bytes of output still gives UNKNOWN and stops the run.
   - A very large number of errors (S/memory-3/HANDOFF.md, measured on real builds): 1458 errors (795060 bytes) give the right HEADER FAULT and exit 0. 3402 errors (1855140 bytes) give RUN_DEPTH, exit 125, no result line. The largest case seen in the other tests is 418 errors. The stop is seen and names the issue. 40 builds in one entry all end, so the caps do not use up the byte budget.
7. Mutation check again, on the text after the cap repair (S/mutate-3/RESULT.md): `isEarlierRemark` 3/3, `isEarlier` 4/4, `hintOf` 1/1, `buildCaps` 4/4 killed. Not covered (exit 2, not a pass): `capsOf`.
8. Wording repair (S/wording-1226/HANDOFF.md). The remark `an error in a macro at PATH:LINE was not looked up` was false when a second build did look at that line (S/blame-3/raw/3.txt, root-2). It is now `an error at PATH:LINE is not traced to a line of the program`, in `remarkText`. Text only. `lawRemarkText` refused the old text first. The wanted text of `lawHint` was changed only after its refusal. Real build after it: right line (root-3).
9. The question `blame` (S/blame-3): a missing semicolon in block 1 names block 1, one in the imports names the imports, and an `assert_eq!` that cannot compile in block 2 names block 2, each with the hint. A const fault in a generic function of block 1 names block 1 and not the entry that calls it. Two calls that fail at one line of the parent give the place of that line and not the names of the two entries.
10. Test state (main session). `main` on the final text, after the wording repair: 129 pass, 0 FAIL, EXIT 0, nothing left (root S/s7-main-root5). The same numbers before the wording repair (root S/s7-main-root4).

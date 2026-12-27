# HANDOFF: blame repair of the compile check (2026-12-26)
W = /Users/oobi/Documents/issue-laws-work. S = /private/tmp/claude-501/s/465332834501/scratchpad.

## State
- NOTHING IN W IS CHANGED. No check, no test and no build was run. `before2/` is not made. HANDOFF-repair.md has no new section.
- Done: reading only. The [sub-budget] hook stopped the run ("4 calls / 121173 ctx") at the first call after the reads.
- All text below is a plan from reading. None of the code was checked with langc. "Predicted" means not seen.

## Decisions of the main session (they replace the plan below where they differ)
- D1. The case "second look without a place" IS in scope.
- D2. Fault 2 is repaired with a remark, NOT with plain cargo. `askAbout` does not change, so there is no larger output and no additional build. `Remark` gets a third kind that holds a Locator. Its text: `an error in a macro at PATH:LINE was not looked up`.
- D3. The remark is made in `faultWith` (459), and only if the label of `r` is HEADER FAULT (for CRATE FAULT the question was plain cargo, which gives all errors). `used` empty: one remark for each different locator of the build text. `used` not empty: one for each different locator except the first, which was looked up. So `locatorsOf` (distinct) is necessary, and `locatorOf t` = `listGet (locatorsOf t) 0`.
- D4. In `nextOf`, `again` keeps only `placed` places, so a remark of an earlier build does not stay in a later result. `onlySame` uses `placed` in both parts, as in the plan below.
- D5. Two builders. Builder 1: before2/, the test cases, red runs, and if fault 3 is real. Builder 2: laws, refusals, repair, green runs, the section in HANDOFF-repair.md.
- D6. Wanted for fault 2, crate 3: the line of the plan below WITHOUT the two_macro places, and then `; an error in a macro at PATH:LINE was not looked up`, with the PATH:LINE of the second macro. Which macro is first depends on the build text: the test accepts the sequence that cargocho gives, but wants one macro named by its entry and the other one by its line.
- D7. A new test case for fault 1 on a made-up crate is not necessary if there is no simple header that gives an error without a place after a same_as error. The law is then the only test, and the report says so.

## Read
- s5-compile-rules.lang: 1 to 50, 110 to 164, 172 to 351, 380 to 525, 540 to 624.
- s5-compile.lang: 1 to 118. s5-compile-test.lang: 1 to 217, 240 to 327. s3-adapter.lang: 1 to 90. tools/s6-big.lang: 1 to 37. HANDOFF-repair.md: all.
- NOT read: `entriesFrom` in s3-run.lang, `withHeaders` in s5-cargo-fetch.lang, rules 352 to 379 and 526 to 539, repairCases (test file 218 to 239), and the users of the result line in W/flows (the search for them was the call that was stopped).

## One type change for faults 1 and 3 (rules 121 to 126)
A remark is one more kind of HeaderPlace. The old laws use only the constructors, so by reading none of their texts changes.
```
def Remark : Type 0 := Sum Unit Unit
def HeaderPlace : Type 0 := Sum Unit (Sum BlockNo (Sum EntryPlace (Sum LineNo Remark)))
def aroundLine : LineNo -> HeaderPlace := fun (n : LineNo) => inr (inr (inr (inl n)))
def remark : Remark -> HeaderPlace := fun (m : Remark) => inr (inr (inr (inr m)))
def withoutPlace : HeaderPlace := remark (inl unit)
def earlierCause : HeaderPlace := remark (inr unit)
def remarkText : Remark -> Text := fun (m : Remark) => either (fun (_ : Unit) => "an error of the program without a place, see the errors") (fun (_ : Unit) => "the cause can be in an earlier place: look for a bracket or a quote that is not closed") m
```
- Three definitions take HeaderPlace apart and need the new inner type `Sum LineNo Remark`: `isAround` (142; a remark gives false), `placeText` (218; a remark gives `remarkText`), `sameEntry` (564; a remark gives `nothingLeftOut`).
- New `isRemark`, with the form of `isAround`, and `placed ps` = the places that are not remarks.
- `onlySame` (578) must use `placed ps` in both of its parts. If not, a remark changes `again` to `decided`: a closure without an input and with an open quote is only in pair pieces, and its result could change from COMPILES to HEADER FAULT. Each `again` still leaves out one law or more, so the bound of `laterBuilds` stays.

## Fault 1 (nextOf, 588)
Law first, after `lawNext`. Add the type change before it, so that the refusal is about the value:
```
def lawNextWithoutPlace : Path (List Next) (nexts [nextOf gSame (headerFault noPlaces), nextOf pairFaults (headerFault noPlaces), nextOf noPlaces (headerFault noPlaces)]) (nexts [decided (headerFault (listAppend gSame (headerPlaces [withoutPlace]))), decided (headerFault (headerPlaces [withoutPlace])), decided (headerFault noPlaces)]) := refl
```
Repair: in the HEADER FAULT branch use `(listAppend found (remaining (faultPlaces r)))`, where `remaining ps` is `headerPlaces [withoutPlace]` if ps is empty, and ps if not. The old case `nextOf noPlaces (headerFault noPlaces)` goes through the branch before it and stays.

## Fault 2 (askAbout, 451)
Smallest repair, with no additional build: ask plain cargo when there are two or more different locators. Plain cargo gives the full text of all errors, and `usedAt` reads each of them. A CRATE FAULT already does this.
- New `locatorsOf : CompilerText -> List Locator` = `distinctTexts` of the list that `locatorOf` makes now. `locatorOf t` = `listGet (locatorsOf t) 0` (lawLocators stays).
- In `askAbout`: `plainText` for CRATE FAULT or for two or more locators, else `fullTextAt l`. lawAskAbout and lawAskFor have only one locator in each text, so they stay.
- Law: `askAbout` with a build text that has lib.rs:3 and lib.rs:9 and the result `headerFault (headerPlaces [inImports])` gives `someQuestion plainText`; lib.rs:3 two times gives `fullTextAt`.
- Costs to report: plain cargo also prints the warnings of the parent. More than 400000 bytes stops the run (as for a CRATE FAULT), and a longer text brings the known RUN_DEPTH limit nearer.
- STILL SILENT after this repair, and also today with one locator: a second look that gives no place (time-out, output over the cap, or no line of the program in the text). `faultWith` (459) then returns the old places and does not name PATH:LINE. The other wanted text of the task ("another error at that PATH:LINE") would close this with a remark that holds a Locator. By reading, no old law has this case. Decide, or report it as open.

## Fault 3 (placeAt, 140): REAL OR NOT IS NOT KNOWN
- By reading: `headerOfCells`, `namedHeadersOf`, `ifAll` and `programOf` do not look at quotes or brackets. `entriesFrom` and `withHeaders` are not read, so look there first.
- Predicted for g with input `"x` and a later h with `"y"`, one cases block: the number of quotes is odd, rustc stops in its lexer, and its errors (unterminated string, and perhaps an unknown prefix `y`) are on lines of h. With two cases blocks the number is even, and the errors are of a different kind.
- Predicted for brackets: each closure and input is inside brackets on its own line, so the error is mostly on that line. An open bracket in imports or cases ends at a frame line, and that text already says "look for a bracket or a quote that is not closed".
- Run the case on a made-up crate BEFORE any repair. If the line names g, change nothing.
- If it is real: add `earlierCause` after the places when an `E ` line has "unterminated", "unclosed", "mismatched closing delimiter" or "unexpected closing delimiter" AND its place is not `aroundLine`. The second condition is necessary: lawResults and lawResultTexts want only `aroundLine 39` for "this file contains an unclosed delimiter".
- Do it in `ownPlaces` (230). `saysOne` (237) is below it, so move `ownPlaces` below `saysOne`. Make `linePlaces x h` one time and give it to a helper function (arena of 2 GiB).
- Law: `resultOf` on smallHeader. Line 15 with "E0765  unterminated double quote string" gives `[entryAt "a::f" 2 neverPanics, earlierCause]`. Line 15 with "E0308  mismatched types" gives no remark. Line 39 with the unclosed delimiter gives `[aroundLine 39]`.

## Test file
- New section 6h `blameCases` after `bigCases`, in the form of `pairCases`: a header of 19 objects, `pairRun`, and at the end `putText (headerFile r) "{headerJson}\n" fine`. Add `blameCases r,` after `bigCases r,` in `smallCases` (314), and an entry `blames` in the form of `pairs`.
- Fault 2, crate 3: put the library `macroLibrary` plus a second exported macro `broken_too` (the same form, its type error on another line), and put `(libraryOf 3)` back after the run, because `unchanged` compares the digests. Functions: goodEntry, `wrong` with `double("x")`, `one_macro` with `made_up::broken!(n)`, `two_macro` with `made_up::broken_too!(n)`, each with input 1. Wanted line, one time, exit 1:
  `own-crate-3: HEADER FAULT: wrong input 1 (never_panics); wrong input 1 (same_as); one_macro input 1 (never_panics); one_macro input 1 (same_as); two_macro input 1 (never_panics); two_macro input 1 (same_as)`
  Predicted red now: the two_macro places are not there.
- Fault 3, crate 4: goodEntry, `g_text` and `h_text` with `|s: &str| s.len()`, inputs `"x` and `"y"`. Wanted, if real: one HEADER FAULT line, and "the cause can be in an earlier place" one time.

## Next steps, in order
1. Copy the three .lang files to W/flows/s5-check/before2/ with an errand script.
2. Read `entriesFrom` and `withHeaders`. Search W/flows for programs that read the text after "HEADER FAULT".
3. Add blameCases to the test file and run entry `blames` in a new root in S: see faults 2 and 3 red, or fault 3 not real.
4. For each fault: law, refusal, repair.
5. Check the three files (exit 0). Run `blames`, `repairs` and `pairs` of the test file and `big` of tools/s6-big.lang, each in a new root. Do not run `main`.
6. Add the section "Blame repair (12-26)" to HANDOFF-repair.md.
All limits of the first task text stay in force.

## Builder 1 (12-26): tests written, no repair
- Done: `before2/` (3 files, digests equal to the sources before my edit), section 6h of s5-compile-test.lang (from "-- 6h." to `blameCases`), `blameCases r,` in `smallCases`, and the entry `blames` at the end. s5-compile-rules.lang and s5-compile.lang are not changed.
- mcp__langc__check of the test file: exit 0. `lawBlameLine` was refused first (PATH_END, empty body), then it passed.
- Entry `blames`, root S/blames-2: exit 1, 2 pass, 2 FAIL. Entry `pairs`, root S/blames-pairs-1: exit 0, 7 pass, 0 FAIL. `main`, `repairs`, `children` and `big` were not run.

### Fault 2 (crate 3): red, but NOT for the predicted reason
- There is no result line. Word for word: `FAIL the macro that was not looked up is named by its place: exit 125` and `langc: RUN_OOM: oneAt: the arena limit is reached`. So "the two_macro places are not there" was not seen. The remark alone can not make this case green: the stop must go away too.
- The stop is there each time (4 headers for crate 3): goodEntry + wrong + one_macro + two_macro (also with good quotes in crate 4), goodEntry + one_macro + two_macro, and one_macro + two_macro.
- one_macro alone does not stop: `own-crate-3: HEADER FAULT: one_macro input 1 (never_panics); one_macro input 1 (same_as)`. Its question was plain cargo.
- For the program that was on the disk after the stop of one_macro + two_macro: cargocho gives two E lines, `parent/src/lib.rs:7:24` and then `:14:24`, each with an absolute path. The second look at line 7 has 9 diagnostics (109 lines). Plain cargo has 18 errors (202 lines).
- `usedAt` alone on these two texts, each in its own process, does not stop (9 and 18 places). `instantiatedAt` on the text at line 7 does not stop (0 places). So WHERE THE ARENA GOES IS NOT KNOWN. Not measured: `faultWith`, `nextOf`, `laterBuilds`, the text for the screen, and goodEntry + wrong + one_macro.
- The test accepts one_macro by its entry with line 14, or two_macro by its entry with line 7. The path in the wanted text is `{crateDir r 3}/parent/src/lib.rs`.
- After crate 3 the test deletes RUNNING and target of 3, as `bigCases` does. If not, a stop of 3 also refuses the run of 4 (seen in root S/blames-1).

### Fault 3 (crate 4): REAL
- `own-crate-4: HEADER FAULT: h_text input 1 (same_as); h_text input 1 (never_panics)`. The open quote is in the input of g_text. g_text is only in the line NOT USABLE AS A PAIR.
- 10 builds, each with one error. The first two E lines: `E src/bin/compile.rs:40:50  E0765  unterminated double quote string` and `E src/bin/compile.rs:45:73  E0765  unterminated double quote string`. All 10 have the text "unterminated double quote string", so the text condition of the plan fits.
- The case wants exit 1, one `own-crate-4: HEADER FAULT: ` and "the cause can be in an earlier place" one time. It is red now.

### Probes (not part of W)
S/blame-repair-1226/probe-oom.lang, probe-two-macros.lang and probe-sites.lang. Each takes a root that `blames` made, and changes it (S/blames-1 has the library with two macros in crate 3).

## Arena stop (12-26): diagnosis, no repair
### Cause (measured with pure probes, no build)
- `afterFirst` (s5-compile-rules.lang:422) uses two times the memory for each additional part. Its fold step is `boolIf (intEq n 0) (rest 1) (cons x (rest 1))`. `boolIf` makes both of its values, so each part calls `rest 1` two times: about 2^N calls for N parts. A part is one line that starts with `error` in the second look.
- Made-up text, N errors, each definition alone in its own process (S/arena-1226/pure.lang, started by pure-run.lang): `afterFirst` gives an answer for 4 to 19 parts and stops (RUN_OOM) for 20 and 21. `usedAt`: answer for 16 and 18, stop for 20. `fromError`, which calls `afterFirst` two times: answer for 16, 17 and 18, stop for 19.
- Controls that do not stop: `textSplit` alone (18), `instantiatedAt` (20), `fromError` on 3 errors with 200 long padding lines (the size of the text is not the cause), and `afterFirstOnce`, the same function with one call of `rest` (21 and 200 parts).
- `usedAt` calls `afterFirst` one time and `fromError` two times on the same text, so a run of the check uses more than `usedAt` alone. That is why Builder 1 saw no stop with `usedAt` alone on 18 errors.
- Not measured: bytes. `/usr/bin/time -l` gave no memory line in the sandbox, so the numbers are "stop" or "no stop" only.

### Real builds (S/arena-1226/looks.lang, root S/arena-1226/root-1, crate 3 with two macros in its library)
traced.lang is a copy of s5-compile.lang that prints a line before and after each build. Parts = lines that start with `error` in the second look. Each run had 2 builds: the first build, then the second look. No stop came later than the second look.

| header of crate 3 | second look | parts | lines | rules of W | rules-once.lang |
|---|---|---|---|---|---|
| one, 1 input | plain cargo | 6 | 59 | HEADER FAULT | not run |
| one, 2 inputs | plain cargo | 11 | 114 | HEADER FAULT | not run |
| good + one | plain cargo | 12 | 125 | HEADER FAULT | not run |
| good + wrong + one | lib.rs:7 | 15 | 181 | HEADER FAULT | HEADER FAULT, same line |
| one, 3 inputs | plain cargo | 16 | 169 | HEADER FAULT | not run |
| good + wrong + one + two | lib.rs:7 | 19 | 229 | RUN_OOM | HEADER FAULT |
| one, 4 inputs | plain cargo | 21 | 224 | RUN_OOM | HEADER FAULT |
| good + one + two | plain cargo | 31 | 334 | RUN_OOM | HEADER FAULT |

### Answers
1. 2 builds, and the last one is the second look. The number of builds is not the cause, and the size of the text is not the cause (see the control with padding). The cause is the number of error parts in one second look: 16 gives a result, 19 stops. 17 and 18 were not seen in a real build.
2. goodEntry + wrong + one_macro does not stop (15 parts). The smallest header that I found: ONE function, one broken macro, 4 inputs. With 3 inputs it does not stop. Two macros are not necessary.
3. `afterFirst`, through `usedAt` and `fromError`. rules-once.lang differs from the rules of W only in `afterFirst` (and in absolute import paths), and with it the three headers that stopped give a result line.
4. From the cause only, no real crate was run or read: yes, it is possible. Necessary: a second look (an error line in another crate, or a failed build without a cause) with about 19 or more error parts. One function with one input gave 6 parts, and each more input gave 5 more, so an ordinary number of inputs is enough if the closure brings an error with its place in the parent. A header without a second look can not stop for this cause. Which of the 19 crates have this is NOT KNOWN.
5. Smallest repair, one definition (line 422), NOT made in W:
```
def afterFirst : List Text -> List Text := fun (xs : List Text) => fold (fun (x : Text) (rest : Int -> List Text) (n : Int) => listAppend (boolIf (intEq n 0) (names []) (names [x])) (rest 1)) (fun (_ : Int) => names []) xs 0
```
Law, below `afterFirst` (40 marks, then 39 marks):
```
def lawManyParts : Path (List Text) (afterFirst (textSplit "." "........................................")) (textSplit "." ".......................................") := refl
```
- Seen: with the rules of W the check refuses the law with `OOM: lawManyParts` (law-now.lang). With the repair it passes (law-once.lang), and rules-once.lang passes the check with all its old laws. For 0, 1 and 3 parts the two forms give the same list (`lawSameParts` in pure.lang).
- What it can break: no changed value was seen. Longer texts now go through the later rules, so the known RUN_DEPTH limit can be the next stop (31 parts and 334 lines are good). The refusal of the law is OOM and not PATH_END.
- The remark of D2 is still necessary: with rules-once.lang, good + wrong + one + two gives the line WITHOUT the two_macro places, as the plan predicted.

### Not done
- No other fold was searched for the same form (two calls of `rest` in a `boolIf`), and no search was made for other users of `afterFirst`. `blames`, `pairs`, `repairs`, `children` and `big` were not run with the repair.
- looks.lang `main` ends with exit 1: `harness-parent and the parent sources have not changed` fails because the probe leaves its two-macro library in crate 3 of root-1. The entry `onceAgain` gives the runs with rules-once.lang.
- Files in S/arena-1226: pure.lang, pure-run.lang, make-traced.lang (makes traced.lang, traced-once.lang, rules-once.lang), looks.lang, law-now.lang, law-once.lang, find.lang, fix-names.lang.

## Builder 2a (12-26): the arena stop is repaired, faults 1 to 3 are not
### Edits (only s5-compile-rules.lang; s5-compile.lang and s5-compile-test.lang are not changed)
- 424, new: `lawManyParts`, with the text of the section "Arena stop". Line 423 is its comment.
- 422, `afterFirst`: the repair of the section "Arena stop", word for word. It calls `rest 1` one time.
- All lines of the rules after 422 are now 2 lower in the file (old 451 is 453). The line numbers in the plan above are the old ones.
- The refusal, before the repair: exit 1, `langc: OOM: lawManyParts: /Users/oobi/Documents/issue-laws-work/s5-compile-rules.lang:424:1: the arena limit is reached`.
- After the repair, mcp__langc__check: s5-compile-rules.lang exit 0, s5-compile.lang exit 0, s5-compile-test.lang exit 0. No old law, test or wanted value was changed.

### Search for the same form
Method: errgrep for `fold` and for `rest` in the three files (S/arena-repair-1226/find-folds.lang), then reading. The language refuses recursion without `fold`, so these are all the recursive functions of the three files. Work can double only if the rest is a FUNCTION that is called two times. A rest that is a finished value is made one time, also if it is used two times. This is from reading; the step counts were not measured. No other definition needed a repair.

Rest is a function:
- rules 52 `numbered`, 137 `blockLines`, 147 `markedLines`, 347 `firstLines`, and test file 278 `numbersTo` (also s6-big.lang 14): one call for each step. `firstLines` goes through all lines also after the limit, but the work is linear.
- s5-compile.lang 92 `attempts` (with `attempt` 90 and `judged` 88): `judged` is made two times in `attempt`, but it calls `rest` only inside the function that gets the disk answer, so nothing is called while the values are made. At run time one branch goes on. No doubling.
- s5-compile.lang 134 `allStep` (with `oneIssue` 119): this is the nearest candidate. `rest` is in both values of a `boolIf`, three times in the text. Only the first value (`plain`, 94) calls it immediately, one time. The other two calls are inside functions of the disk answer. The list is the 19 crates, so it does not grow with a header or with compiler text. No doubling.

Rest is a finished value that is used two times (no doubling):
- rules 21 `namedHeadersOf` (one row for each crate) and 356 `lastLine` (compiler text, the rest is a Text).
- s5-compile.lang 38 `lookStep` (19 crates, the rest is a Step).
- test file 206 `manyLines`: the text doubles on purpose, with a constant number of steps.

Rest is a finished value that is used one time: rules 63, 224 and 570; s5-compile.lang 100; test file 113, 311 and 346. The folds in s5-compile.lang 31, 57, 111 and 132 take one value apart and do not repeat.
- `fromError` (now 450) still calls `afterFirst` two times on the same text. That is a constant factor of 2, not a doubling for each part.

### Runs (one at a time, each root new in S/arena-repair-1226)
No output has RUN_OOM or RUN_DEPTH. A case that passes does not print the text of its build.

| entry | root | exit | pass | FAIL |
|---|---|---|---|---|
| blames | blames-1 | 1 | 2 | 2 |
| pairs | pairs-1 | 0 | 7 | 0 |
| repairs | repairs-1 | 0 | 16 | 0 |
| big (tools/s6-big.lang) | big-1 | 0 | 3 | 0 |

Result lines of `blames`, word for word:
```
FAIL the macro that was not looked up is named by its place: exit 1
own-crate-3: HEADER FAULT: wrong input 1 (never_panics); wrong input 1 (same_as); one_macro input 1 (never_panics); one_macro input 1 (same_as)
own-crate-3: NOT BUILT, needs the call or the value of a law: returns fails
pass RUNNING and target of 3 are deleted
FAIL a quote that is not closed in an earlier entry: exit 1
own-crate-4: HEADER FAULT: h_text input 1 (same_as); h_text input 1 (never_panics)
pass harness-parent and the parent sources have not changed
```
- Crate 3 was `exit 125` with RUN_OOM. Now it gives a result line, without two_macro. The build text has both places: `parent/src/lib.rs:7:24` and `parent/src/lib.rs:14:24`. The line names one_macro (line 7 was looked up), so the remark must name line 14.
- Crate 4 has the same line as before.

Lines of `pairs`: pass a closure without an input is built as the second function; pass the program has that closure in same_as and round_trip; pass two entries with one last segment and two types; pass round_trip with a type error does not change COMPILES; pass a bad closure without an input is named; pass a borrow error behind a pair with a type error; pass harness-parent and the parent sources have not changed.

Lines of `repairs`: pass a build script that sends programs to rustc by stdin; pass the wrapper passes stdin, output and exit code; pass the build script of 1 is deleted; pass the disk is read before a second look; pass the big file of 6 is deleted; pass no second look below the floor; pass the disk is read before a build without same_as; pass the big file of 14 is deleted; pass no build without same_as below the floor; pass a normal end deletes RUNNING; pass a run that SIGINT stops; pass a new start is refused; pass a wait of 25 s for the run that SIGINT stopped; pass RUNNING and target are deleted by hand; pass a start without RUNNING compiles; pass harness-parent and the parent sources have not changed.

Lines of `big`: pass one large header fits in one process; pass a type error in each closure of a large header; pass harness-parent and the parent sources have not changed.

### Not done
- Faults 1 to 3: no repair. The two FAIL lines of `blames` stay until then.
- `main` and `children` were not run. `one`, `all` and `freeze` were not run on W.
- Imported helpers in other files (s5-cargo-fetch.lang, s5-fetch.lang, s5-fetch-test.lang, s3-run.lang and others) were not searched for the same form.
- The largest number of error parts in a real build with the repair is 31 (section "Arena stop"). Where RUN_DEPTH starts for longer compiler text was not measured.
- repair-mutate was not run on `afterFirst`. Nothing is staged.

## Builder 2b (12-26): faults 1 to 3
The files before this work: S/blame-repair-2b/before. Only s5-compile-rules.lang is changed in the steps below. Names are given and not old line numbers.
### Step 1, the type change: DONE, check exit 0
- `Locator` is now above `Remark` (it was in section 10). `Remark := Sum Unit (Sum Unit Locator)`, with `withoutPlace`, `earlierCause`, `notLookedUp l` and `remarkText`. `isAround`, `placeText` and `sameEntry` have the new inner type. New: `isRemark`, `placed`, laws `lawPlaced` and `lawRemarkText`.
- D4: law `lawNextRemark` first. Refusal: `PATH_END: lawNextRemark: ... the path at i1 is cons (inl (inr (inl (cons (inr (inr (inl (pair "g" (pair 1 (inr (inl unit))))))) (cons (inr (inr (inr (inr (inr (inl unit)))))) nil)))))` (a remark gave `decided`). Repair: `onlySame ps = allSame (placed ps)`, and `again` in `nextOf` keeps only `placed` places. Check exit 0.
### Fault 1: REPAIRED, check exit 0
- Law `lawNextWithoutPlace`, text of the plan. Refusal: `PATH_END: lawNextWithoutPlace: ... the path at i1 is cons (inl (inr (inl (cons (inr (inr (inl (pair "g" (pair 1 (inr (inl unit))))))) nil)))) (cons (inl (inr (inl nil))) ...), but the type needs ... (cons (inr (inr (inr (inr (inl unit))))) nil)`.
- Repair: new `orWithoutPlace`, used in the HEADER FAULT branch of `nextOf`. By reading, `foundFault` and `faultWith` never give HEADER FAULT without a place, so the law is the only test (D7).
### Fault 2: REPAIRED in the rules, check exit 0
- Law `lawNotLookedUp` (with `twoMacros`), 5 cases through `resultWith`: no place and one locator; no place and two; a place and two; the same locator two times; CRATE FAULT with two (no remark). Refusal: `PATH_END: lawNotLookedUp: ... the path at i1 is cons (inr (inl (cons (inl unit) nil))) (cons (inr (inl (cons (inl unit) nil))) ...` (imports alone, no remark).
- Repair: `locatorsOf` (distinct), `locatorOf t = listGet (locatorsOf t) 0`, `leftLocators`, `lookRemarks`, `faultAnd`, and `faultWith` uses them. `askAbout` is not changed.
### Fault 3: REPAIRED in the rules, check exit 0
- Law `lawEarlierCause` (lines 15, 15 and 39 of smallHeader). Refusal: `PATH_END: lawEarlierCause: ... the path at i1 is cons (inr (inl (cons (inr (inr (inl (pair "a::f" (pair 2 (inl unit)))))) nil))) ..., but the type needs ... (cons (inr (inr (inr (inr (inr (inl unit)))))) nil)`.
- Repair: `openWords`, `openSites`, `openPlaces`, `placesIn`. `ownPlaces` moved below `saysOne`, and it makes `linePlaces x h` one time.
### Checks of the three files after the repairs: exit 0 each (rules, s5-compile.lang, s5-compile-test.lang)
- AFTER these checks and after the four runs, `lawEarlierCause` got three more cases at line 15 (unclosed, mismatched and unexpected closing delimiter). They passed immediately, so they have no refusal. Only the rules file was checked again (exit 0). No definition changed after the runs.
- s5-compile.lang and s5-compile-test.lang are equal to S/blame-repair-2b/before (`cmp` exit 0). No wanted text of 6h was changed.
- `diff` of the rules: the lines taken out are only the definitions HeaderPlace, aroundLine, isAround, placeText, ownPlaces, Locator, locatorOf, faultWith (and its comment), sameEntry, onlySame and nextOf. No old law is in that list.
### Runs (one at a time, each root new in S/blame-repair-2b; no RUN_OOM, no RUN_DEPTH)

| entry | root | exit | pass | FAIL |
|---|---|---|---|---|
| blames | blames-1 | 0 | 4 | 0 |
| pairs | pairs-1 | 0 | 7 | 0 |
| repairs | repairs-1 | 0 | 16 | 0 |
| big (tools/s6-big.lang) | big-1 | 0 | 3 | 0 |

Result lines, from `blames-1/out/s5-compile/own-crate-3.txt` and `own-crate-4.txt`, word for word:
```
own-crate-3: HEADER FAULT: wrong input 1 (never_panics); wrong input 1 (same_as); one_macro input 1 (never_panics); one_macro input 1 (same_as); an error in a macro at /private/tmp/claude-501/s/465332834501/scratchpad/blame-repair-2b/blames-1/crates/own-crate-3/parent/src/lib.rs:14 was not looked up
own-crate-4: HEADER FAULT: h_text input 1 (same_as); h_text input 1 (never_panics); the cause can be in an earlier place: look for a bracket or a quote that is not closed
```
### Not done by builder 2b (the [sub-budget] hook stopped the run at 25 calls / 113531 ctx)
1. HANDOFF-repair.md is NOT changed: it was not read, and the hook stopped the search of its headings. Add at its end:
   `## Blame repair (12-26)` / `Three faults of the result line are repaired in s5-compile-rules.lang: a fault without a place after earlier places gets a remark (law only), each macro error that was not looked up is named by PATH:LINE, and an open quote or bracket gets the remark that the cause can be in an earlier place. askAbout and the number of builds do not change. blames 4/0, pairs 7/0, repairs 16/0, big 3/0 (pass/FAIL). Details: HANDOFF-blame.md, section "Builder 2b".`
2. Run mcp__langc__check again on W/s5-compile.lang and W/s5-compile-test.lang, because of the three law cases above.
3. The new line numbers are not listed. S/blame-repair-2b/evidence.lang has the search, but it stops with RUN_FUEL in its last step: print `outText o` there and do not join `linesOf`.
4. repair-mutate was not run on the new definitions. `main`, `children`, `one`, `all` and `freeze` were not run. Nothing is staged.
5. Open points, from reading only: (a) if one build has an open quote AND a second look, `earlierCause` comes before the places of the second look; (b) an error on the imports also gets `earlierCause`, although no header text is before it; (c) an E line whose message only quotes a name with "unclosed" or "unterminated" in it also gets the remark; (d) if the second look at the first locator gives no place, the remark also says for that one "was not looked up" (D3).

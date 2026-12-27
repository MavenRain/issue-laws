# HANDOFF-edit: NOTHING IS CHANGED IN W YET (2026-12-26)
The agent budget hook stopped the work during the reading (4 calls, 134,680 tokens of context). No edit, no check, no test run, no root made. The only new file is the scratch script S/s6-edit-tool.lang (runs one command of its arguments, prints the output). S = /private/tmp/claude-501/s/111893687596/scratchpad.
Split the rest: one agent for A and B (test file), one for C (repair). Read only the lines named here: each Read also adds a long outline.

A. CONTROL OF THE TIME LIMIT (s5-compile-test.lang; text in HANDOFF-limit.md lines 29 and 33-38)
- Import line after line 7. No name in it is defined in the test file, as far as I read (I did not read lines 148-204 and 233-239).
- The task wants the control BEFORE the old cases, but HANDOFF-limit.md puts it after line 134. Make `def controlCases : Root -> Step` from the 6 lines, above line 125, and put `controlCases r,` in timeCases before line 130. Old lines 126-136 stay as they are.
- The control needs harness-compile of 17 and out/s5-compile/rustc-limit-2048. In `main`, allRun makes them.
- No entry has timeCases without allRun, and line 126 needs late.txt of 13 from allRun. So run the control from a scratch script: suiteOf, then `oneAt` of own-crate-17, then controlCases.
- The control uses `timeout --foreground 12`: only the first process is stopped.

B. LARGE HEADER (text in HANDOFF-big.md lines 16-33)
- Put it before line 264, `bigCases r,` after line 284, the entry `big` at the end. headerFile (232) and runningFile (214) are above it.
- bigCases leaves the big header in headers/s2-test.json. Add as last step: putText (headerFile r) "{headerJson}\n" fine, as pairCases does.
- It is the red test: the probe saw good 8x3 give RUN_OOM. Wrong 8x3 was never run.

C. CAUSE OF RUN_OOM: read in the code, NOT measured (line numbers of s5-compile-rules.lang)
- `ownPlaces` (219) calls `placeOfLine` (139) for each error line. Each call makes `linePlaces` (138) again: all lines, and `piecesOf` (76) again for each case block. Cost: errors x program lines.
- `failedBuild` (234) has ownPlaces two times. `askFor` (433) has resultOf up to 5 times, `resultWith` (438) up to 5 times. `usedPlaces` (437) has the same loop.
- `distinctPlaces` (218) makes placeText two times for each pair of errors. `leftOutOf` (529) does so with keyText, and `laterBuilds` (531) calls it for all pieces: 408 pieces and 128 keys for 8x3.
- This fits the numbers of the probe: 6x3 without a type error fits, 5x1 with errors does not. `same` 8x3 has no error and also fails, so the loops of `laterBuilds` and `unbuiltClosures` (380) can matter too.
- docs/PLAN.md line 598 of errand-lang: the RUN_OOM cap is 2 GiB. Not found out: are arguments evaluated one time, is boolIf strict, how much does listGet cost.
SMALLEST REPAIR TO TRY (not checked). It keeps each result and each old law:
```
def placeAt : List LinePlace -> LineNo -> HeaderPlace := (the fold of line 139 on a given list)
def placeOfLine := fun (left : LeftOut) (h : Header) (wanted : LineNo) => placeAt (linePlaces left h) wanted
def placesOfSites : List LinePlace -> List ErrorSite -> List HeaderPlace := (the bind of line 219 with placeAt)
def ownPlaces := fun (x : LeftOut) (h : Header) (t : CompilerText) => distinctPlaces (placesOfSites (linePlaces x h) (sitesOf t))
```
Then usedPlaces with placesOfSites. Then askFor and resultWith with one resultOf, given to a helper as an argument. Then distinctPlaces and leftOutOf on pairs of text and value. Measure after each step (S/s6-big.lang, entry `search`, SPEC like 8,3,long,good), and stop when 8x3 good and wrong fit.
Text to correct: line 502 of the rules and line 3 of s5-compile.lang say that `timeout` stops the whole build. For cargocho, cargocho does that.

NOT DONE: steps 2 to 6 of the task. The three checks, `big` and the control were not run. The three comparisons said SAME: no repair from them.
NOT CLEANED (as HANDOFF-big.md says, I did not look): S/s6-big-root. Run S/s6-big.lang, entry `clean`, args S/s6-big-root.

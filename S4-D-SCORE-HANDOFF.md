# Hand-off: scorer for arm D (2026-12-24, builder 1)

W = /Users/oobi/Documents/issue-laws-work, L = /Users/oobi/Documents/errand-lang/build/langc
S = /private/tmp/claude-501/s/471320877356/scratchpad/score-d

STATE: ONLY READING AND DESIGN ARE DONE. No file of the scorer is changed. No test was run. Arm D cannot be scored yet.
Reason: the sub-agent budget hook ("default budget reached", 148k context) refused Write, Bash and Read before the first edit.
Files made: this file, and `S/probe1.lang` (read only, exit 0). `out/s4-d` did not exist when probe1 listed `W/out`.

## Results of the tests in the task
| test | result |
|---|---|
| A3 made again is byte-equal | NOT RUN |
| trial of D with copies of the A3 outputs | NOT RUN |
| missing or partial D output is a stop | NOT RUN |
| a command with more than other paths is a stop | NOT RUN |

## Facts from the files (read, not assumed)
- No `s4-ab-*.lang` file is in the A3, B or D `FROZEN.txt`. In the `.txt` files below `evidence`, `s4-ab-` is only in `ab-score/step-green.txt`,
  which has exit codes and no hashes. `.json` and `.md` files were searched for names only. An edit is thus permitted.
- D `FROZEN.txt` has 5 code files (`s4-d-rules`, `s4-d-near-rules`, `s4-d-near`, `s4-d-run-rules`, `s4-d-run`), 24 example files, ORDER.txt, 6 score files, and the line `examples = 3`.
- `evidence/s2/arm-d/requests` and `compare` exist. A request has prompt.txt, schema.json, SHA256.txt and shots.txt (from `s4-d-run.lang`).
- A run directory of A3 has command.txt, prompt.txt, schema.json, load.txt, model.txt, model.hex.txt, model.stderr.txt, run.txt (`exit 0` for geo) and model.json.
  D uses the same `oneRun`, so the same files are expected.
- command.txt is one line. The two paths are after `-jf` and `-f`, `W/out/s4-a3/ISSUE/schema.json` and `.../prompt.txt`.
- `ScoredArm` is taken apart with `either` in `s4-ab-arm.lang` (`armName`, `runsOf`, `scoresOf`), `s4-ab-decide.lang` (`armTitle`, line 40) and
  `s4-ab-rate.lang` (`usefulOf` line 28, `binsOf` line 31, `isArmB` line 73). All of them must change together, or the rate file does not check.
- Other files with the text `s4-ab-`: `s4-ab-rate-gate`, `s4-b-close`, `s4-b4-wrapper-probe`, `s4-rustc-limit-test`. Not opened. Check them after the edit.

## Dangers in the existing entries: do not use them for D as they are
1. `s4-ab-decide.lang decide a3`, `decide b`, `s4-ab-all.lang all` and `s4-ab-gate.lang` write in old evidence (`arm-a3/score`, `arm-b/score`, `ab-score`, and `out/s4-a3/*/a`).
2. `score` writes over `ab-score/SCORE.md`.
3. An issue with no model.json is only "not run", and `decide` can still end with exit 0. For D this must be a stop.
4. An answer that is not complete JSON gives an account, no report, and exit 0 of the child.
5. `itemsOf` gives 0 claims for JSON with no `claims` array (for example `\{}`). It looks the same as the legal answer `\{"claims":[]}`.
Items 3 to 5 do not change the recorded A3 numbers: SCORE.md has 6 complete answers, 20 claims, 20 decoded, 0 not decoded. No fault in the A3 scoring was found, but only by reading.

## Design (not written, not checked)
1. `s4-ab-arm.lang`: `ScoredArm := Sum Unit (Sum Unit Unit)`, `armA3 := inl unit`, `armB := inr (inl unit)`, `armD := inr (inr unit)`, and one eliminator:
   `def byArm : (A : Type 0) -> A -> A -> A -> ScoredArm -> A := fun (A : Type 0) (a3 b d : A) (a : ScoredArm) => either (fun (_ : Unit) => a3) (fun (r : Sum Unit Unit) => either (fun (_ : Unit) => b) (fun (_ : Unit) => d) r) a`
   Add a domain type `SiteRoot` (the directory above `out` and `evidence/s2`), `runsIn` and `scoresIn : SiteRoot -> ScoredArm -> ...`, with `runsOf := runsIn work` and `scoresOf := scoresIn work`.
   Thus a trial uses the same code with a directory in S. Extend `lawArmOf`, `lawArmName` and `lawArmDirs` with D first (RED).
2. `s4-ab-score.lang`: `decideOne NAME URL ARM [SITE]`, and one more `decideOne:` line with the number of claims in model.json, decoded, and not decoded. The record files do not change.
3. New `s4-ab-d-rules.lang` (pure, with laws):
   - Command rule: the expected D command is `textReplace "{runs of A3}/{n}/" "{runs of D}/{n}/"` on the A3 command. Verdicts: `onlyPaths` if D is equal to it, `otherCommand` if not,
     and `noPath` if the A3 command does not change under the replacement. A D command that still has the A3 paths is then `otherCommand`, a stop.
   - Answer rule: not complete JSON, or no `claims` array, is a fault. A list of n claims is good, also for n = 0.
4. New `s4-ab-d.lang`, entry `check [SITE]`, writes nothing. For each issue: the 6 files exist, run.txt is `exit 0`, the command rule, prompt.txt is equal to the D request,
   schema.json is equal to the A3 schema, the answer rule. Also `shasum -c` of the A3 and D `FROZEN.txt` and of each request. It names all faults, then stops with exit 1.
5. `s4-ab-decide.lang`: `decide d [NAME|all [SITE]]` does `check` first and makes no directory before it passes. Logs of D go in `arm-d/score`, not in `ab-score`.
   Save the hashes of the D inputs one time (`writeOnce` of `s4-a3-one.lang`), so a later change of an input is a stop.
   `score d [SITE]` needs all 6 accounts and `shasum -c` of `arm-d/score/SHA256.txt`, then writes `arm-d/score/SCORE.md` with A3 (from its records) and D. `score` with no argument stays as it is.
6. New `s4-ab-marks.lang`, entry `marks d [SITE]`: `arm-d/score/MARKS-INPUT.md`. For each issue: the output of the jq filter `expected` (import it from `s4-c-causes.lang`),
   the table `issue | line | filter | law | mark | reason` of MARKS.md with an empty mark, "also in A3" or "not in A3" for each law, and the LOST and NOT DECODED lines for the causes.
   Keep this in its own file: `s4-c-causes.lang` imports `s4-c-rate.lang`, and one arena for all laws can give RUN_OOM.
7. `s4-ab-rate.lang`: it looks small. `usefulOf` and `binsOf` get D (`arm-d/useful`, for example bins `kabd_`, `abd_`; first look that no file uses them), `isArmB` becomes "not A3", so D
   copies a finished A3 row when the claims are the same, then `lawPlaces`, `lawPlan` and the usage texts. Only `L check`. NOT read: the bodies between these lines, and the stubs of `s4-ab-rate-gate.lang`.

## Tests to write: `W/s4-ab-d-test.lang`, with all files that it makes in S
- Regression: copy the 6 A3 model.json files to `S/regress/out/s4-a3`, run `decide a3 all S/regress`. In a copy of `arm-a3/score/SHA256.txt`, replace the two A3 roots with those of S,
  then `shasum -c`, and compare the number of lines with the new SHA256.txt.
- Trial of D: model.json, schema.json and run.txt of A3, prompt.txt of the D request, and the A3 command with the paths of the trial. Then the same comparison of hashes, and the two parts of SCORE.md.
- Stops, one change for each copy: no directory, no model.json, a cut model.json, `\{}`, run.txt with no `exit 0`, another seed in the command, the A3 command as it is, another prompt. No score directory after each stop.
- Legal: `\{"claims":[]}` in one issue gives a row with 0 and exit 0. One claim with a text that is not in the lists gives "not decoded 1".
- RED: stubs with `withStub` (`s3-run.lang`) in S. Do not use the entries of `s4-ab-gate.lang`.

## Commands after the 6 runs: PLANNED, THEY DO NOT EXIST YET
1. `L run W/s4-ab-d.lang check`
2. `L run W/s4-ab-decide.lang decide d`
3. `L run W/s4-ab-decide.lang score d`
4. `L run W/s4-ab-marks.lang marks d`
5. Marks and causes by hand. Then the useful rate, only with a go of the USER.

## For the next builder
- The hook stops a builder at about 5 tool messages or 120k context. Give a larger budget, or make two units: (a) items 1 to 5 of the design with their laws, (b) marks, rate and tests.
- Do not read all the files again. Definitions that are still necessary: `cleanOutput` (`issue-laws.lang`), `intoDir` and the text of run.txt after a time-out (`s4-c-run.lang` 152 to 170),
  `writeOnce` (`s4-a3-one.lang`), `sameFile` (`s4-c-gate.lang`), `s4-ab-rate.lang` lines 20 to 32, 73 to 75 and 303 to the end, the arm stubs in `s4-ab-rate-gate.lang`.
- Read shows at most about 6000 characters for one call.

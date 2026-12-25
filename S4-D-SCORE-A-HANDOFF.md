# Hand-off: third arm D in the scorer, unit A (2026-12-24, builder 2)

STATE: HALF DONE. THE CHANGED FILES WERE NOT CHECKED AFTER THE LAST EDITS. DO NOT RUN `decide` (any arm, any site) BEFORE THE EDITS OF `s4-ab-score.lang` BELOW ARE IN.
Reason: `s4-ab-decide.lang` is new and gives SITE to the child as the 4th argument. `s4-ab-score.lang` is still the old file, which ignores this argument.
Thus `decide a3 all S/regress` would now write in the real `out/s4-a3/*/a`, `a2` and `evidence/s2/arm-a3/score`.
The sub-agent budget hook ("default budget reached, 5 calls") refused each Edit and Bash call after that.

W = /Users/oobi/Documents/issue-laws-work, L = /Users/oobi/Documents/errand-lang/build/langc
S = /private/tmp/claude-501/s/471320877356/scratchpad/score-d

## Files
| file | state |
|---|---|
| `s4-ab-arm.lang` | Changed. Arms, `byArm`, `SiteRoot`, `siteOr`, `runsIn`, `scoresIn`, 4 laws: CHECKED, exit 0. After that check, part 5 was added (`RunText`, `RunEnd`, `onEnd`, `runEndOf`, `isScorable`, `lawRunEnd`, `lackMark`, `isLack`): NOT CHECKED. `timeLimitText := "time limit"` is a GUESS. |
| `s4-ab-rate.lang` | Changed: import, `usefulOf`, `binsD`, `binsOf`, `lawPlaces`, `isArmB` is now `copiesA3`, `planOf`, `lawPlan`. NOT CHECKED. The usage texts and the header still say `a3|b`. |
| `s4-ab-decide.lang` | Whole file written again for `decide d [NAME\|all [SITE]]` and `score d [SITE]`. NOT CHECKED. |
| `s4-ab-score.lang` | NOT CHANGED. A full Write was refused by write-input-size-guard, the Edits by the budget hook. The edits are below. |
| `s4-ab-site-test.lang` | New. Only the entry `arm` is in it. The other entries are below. |

## Tests
| test | result |
|---|---|
| `L run W/s4-ab-site-test.lang arm` | PASS, before part 5 was added: 2 stubs refused (`lawArmName`, `lawArmOf`), `check s4-ab-arm.lang` exit 0 |
| files named `abd_*` or `kabd_*` below W | none. File names only: text was not searched, and a crate that is not below W was not searched |
| check of rate, rate-gate, b-close, ab-all, ab-gate | NOT RUN. There is also no result from before the edit |
| regression of A3, trial of D, missing model.json, cut model.json, empty claims | NOT RUN |

The laws and the bodies of the arm were written in the same step. RED was seen only with stubs after that, not before the bodies.
Nothing was written in old evidence or outputs. `out/s4-d` was not made.

## Not known, read this first
- The text of run.txt at a time limit. `intoDir` in `s4-c-run.lang` line 156 calls `started ... limit dir before`, which that file imports (not in lines 122 to 171). Find `def started :` with errgrep, then correct `timeLimitText` or `runEndOf`.
- `afterRun` (`s4-c-run.lang` line 155) goes to the next issue only if the exit code of a run is 0. If `started` gives a code that is not 0 at a time limit, the later issues of D are not run, and `decide d` then stops with "no model.json". Not verified.
- `s4-ab-gate.lang` was not read. It can have stubs of lines that changed.

## Behaviour that the new decide has
- D: all wanted issues are examined first. No model.json, no run.txt, or a run.txt that is not `exit 0` and not the time limit is a stop with nothing written.
- D: `arm-d/score/INPUTS-SHA256.txt` is compared at each later call. A new run is added, a changed or lost input is a stop.
- D: the logs `decide-d-NAME.txt` are in `arm-d/score`. For A3 and B with a SITE, they are in `SITE/evidence/s2/ab-score`.
- `score d` needs all 6 accounts and a good `shasum -c` of the A3 records and of the D records. The A3 rows always come from the real A3 records.
- A3 and B with no SITE: the same steps, but the plan is now read before the log directory is made. `score X` with a word that is not `d` is now a usage error. Before, the word was ignored.
- JSON with no `claims` array has 0 claims and is named in "no complete answer". The task did not give a rule for this case.

## Edits of `s4-ab-score.lang` (old -> new, use Edit)
1. `Claim, texts, member, sanitize` -> `Claim, texts, noTexts, member, sanitize`
2. `(ScoredArm, armOf, runsOf, scoresOf, GateVerdict, verdictOf, worstOf)` -> `(ScoredArm, SiteRoot, siteOr, byArm, armOf, runsIn, scoresIn, GateVerdict, verdictOf, worstOf, RunText, RunEnd, endedWell, atTimeLimit, endedOther, onEnd, runEndOf, lackMark)`
3. `filtersOf, decodedA3,` -> `filtersOf, itemsOf, undecodedIn, shownSize, decodedA3,`
4. The lines `def ScoreJob`, `def runIn`, `def recordIn` become:
```
def ArmPlace : Type 0 := Prod SiteRoot ScoredArm
def ScoreJob : Type 0 := Prod ArmPlace (Prod IssueLabel SourceLabel)
def armIn : ScoreJob -> ScoredArm := fun (j : ScoreJob) => second (first j)
def scoreDirIn : ScoreJob -> OutDir := fun (j : ScoreJob) => scoresIn (first (first j)) (armIn j)
def runIn : ScoreJob -> OutDir := fun (j : ScoreJob) => "{runsIn (first (first j)) (armIn j)}/{nameIn j}"
def recordIn : ScoreJob -> FilePrefix := fun (j : ScoreJob) => "{scoreDirIn j}/{nameIn j}"
```
5. After `def good`:
```
-- 0. The answer of a run: the reason if there is no complete answer, and the output that is scored.
-- A run of D at its time limit, or with an answer that is not complete, is a result of the model: 0 claims. A run with a different end is not scored.
def LackText : Type 0 := Text
def noLack : Option LackText := none
def lacks : LackText -> Option LackText := fun (t : LackText) => some t
def Answer : Type 0 := Prod (Option LackText) ModelText
def noAnswer : Option Answer := none
def answerWith : Option LackText -> ModelText -> Option Answer := fun (l : Option LackText) (t : ModelText) => some (pair l t)
def answersOf : List (Option Answer) -> List (Option Answer) := fun (xs : List (Option Answer)) => xs
def hasClaims : ModelText -> Bool := fun (t : ModelText) => option false (fun (_ : List Json) => true) (bind (bind (jsonDecode (textTrim t)) (fun (j : Json) => jsonField j "claims")) jsonAsArray)
def jsonLack : ModelText -> Option LackText := fun (s : ModelText) => option (lacks "the answer is not complete JSON") (fun (t : ModelText) => boolIf (hasClaims t) noLack (lacks "the answer is JSON with no `claims` array")) (cleanOutput s)
def answerOf : ModelText -> RunEnd -> Option Answer := fun (t : ModelText) => onEnd (Option Answer) (answerWith (jsonLack t) t) (answerWith (lacks "the run ended at its time limit") "") noAnswer
def lackLines : Option LackText -> List Text := fun (l : Option LackText) => option noTexts (fun (t : LackText) => texts ["{lackMark}{t}"]) l
def lawAnswer : Path (List (Option Answer)) (answersOf [answerOf "\{\"claims\":[]}" endedWell, answerOf "\{\"claims\":[\{\"li" endedWell, answerOf "\{}" endedWell, answerOf "\{\"claims\":[]}" atTimeLimit, answerOf "\{\"claims\":[]}" endedOther]) (answersOf [answerWith noLack "\{\"claims\":[]}", answerWith (lacks "the answer is not complete JSON") "\{\"claims\":[\{\"li", answerWith (lacks "the answer is JSON with no `claims` array") "\{}", answerWith (lacks "the run ended at its time limit") "", noAnswer]) := refl
```
6. Before `def recorded`:
```
def countLine : CandidatesA3 -> ModelText -> List Claim -> Text := fun (c : CandidatesA3) (out : ModelText) (xs : List Claim) => "decideOne: {shownSize (listLen (itemsOf out))} claims in model.json, {shownSize (listLen xs)} decoded, {shownSize (listLen (undecodedIn c out))} not decoded;"
```
7. `recorded`, `scored`, `withA3`, `withAnswer`: the type `ModelText` of the parameter `out` becomes `Answer` (in the type and in the `fun`). Then:
   - `makeDir (scoresOf (first j))` -> `makeDir (scoreDirIn j)`
   - `(accountOf (nameIn j) namedFilters c out)` -> `(listAppend (accountOf (nameIn j) namedFilters c (second out)) (lackLines (first out)))`
   - `(showClaims (keptBy filterFixed xs)) next))))` -> `(showClaims (keptBy filterFixed xs)) (told (countLine c (second out) xs) next)))))`
   - `(cleanOutput out)` -> `(cleanOutput (second out))`, `(decodedA3 c out)` -> `(decodedA3 c (second out))`
8. Before `def started`, and in it `(withAnswer j)` -> `(answered j)`:
```
-- Only arm D reads run.txt. The arms A3 and B keep the rule of their first score.
def answered : ScoreJob -> ModelText -> Script ExitCode := fun (j : ScoreJob) (t : ModelText) => byArm (Script ExitCode) (withAnswer j (pair noLack t)) (withAnswer j (pair noLack t)) (reading "{runIn j}/run.txt" (fun (r : RunText) => option (failed "STOP: {nameIn j}: run.txt has no end that can be scored") (withAnswer j) (answerOf t (runEndOf r)))) (armIn j)
```
9. `started (pair a (pair n u))` -> `started (pair (pair (siteOr (argText args 3)) a) (pair n u))`. Usage and header: `decideOne NAME URL ARM [SITE]`, ARM is a3, b or d.

## Additions to `s4-ab-site-test.lang` (none of this was checked)
Imports: `withPlan` from `s4-c-gate.lang`, `DevIssue` from `s4-guard.lang`, `member` from `issue-laws.lang`, and `(ScoredArm, armA3, armD, SiteRoot, runsIn, scoresIn, runsOf, scoresOf, timeLimitText)` from `s4-ab-arm.lang`.
```
def otherStubs : List Stub := stubs [pair "s4-ab-arm.lang" (pair "timeLimitText) atTimeLimit endedOther" "timeLimitText) endedOther endedOther"), pair "s4-ab-rate.lang" (pair "byArm Bins binsA3 binsB binsD" "byArm Bins binsA3 binsB binsB"), pair "s4-ab-rate.lang" (pair "byArm Bool false true true" "byArm Bool false true false"), pair "s4-ab-score.lang" (pair "(answerWith (lacks \"the run ended at its time limit\") \"\") noAnswer" "(answerWith (jsonLack t) t) noAnswer"), pair "s4-ab-decide.lang" (pair "boolIf (isScorable (runEndOf t)) noLine" "boolIf true noLine"), pair "s4-ab-decide.lang" (pair "(texts [\"none\"]) xs)" "xs xs)")]
def sources : List SourceName := texts ["s4-ab-arm.lang", "s4-ab-rate.lang", "s4-ab-score.lang", "s4-ab-decide.lang", "s4-ab-rate-gate.lang", "s4-b-close.lang", "s4-ab-all.lang", "s4-ab-gate.lang"]
def laws : Entry := entryOf 128000000 0 (makeDir "{place}/red" (fold accepted (fold refused (namesFree (verdict "laws")) (listAppend armStubs otherStubs)) sources true)) onInt

-- 2. A site made of copies of the A3 runs. The A3 runs and records are only read.
def runFiles : List Text := texts ["model.json", "schema.json", "run.txt", "command.txt", "prompt.txt"]
def copiedRun : SiteRoot -> ScoredArm -> DevIssue -> Script ExitCode -> Script ExitCode := fun (s : SiteRoot) (a : ScoredArm) (i : DevIssue) (next : Script ExitCode) => makeDir "{runsIn s a}/{first i}" (withLong (command (listAppend (texts ["/bin/cp"]) (listAppend (map (fun (f : Text) => "{runsOf armA3}/{first i}/{f}") runFiles) (texts ["{runsIn s a}/{first i}/"])))) (fun (code : Nat) (_ err : Text) => boolIf (isZero code) next (failed "STOP: {err}")))
def newSite : SiteRoot -> ScoredArm -> (List DevIssue -> Script ExitCode) -> Script ExitCode := fun (s : SiteRoot) (a : ScoredArm) (k : List DevIssue -> Script ExitCode) => withPlan (fun (xs : List DevIssue) => withLong (command ["/bin/rm", "-rf", s]) (fun (_ : Nat) (_ _ : Text) => fold (copiedRun s a) (k xs) xs))
def WantGood : Type 0 := Bool
def scorer : WantGood -> List Text -> Continue -> Continue := fun (want : WantGood) (args : List Text) (k : Continue) (ok : Bool) => withLong (command (listAppend (texts [langc, "run", "{work}/s4-ab-decide.lang"]) args)) (fun (code : Nat) (out err : Text) => told "[{textJoin " " args}] exit {shownNat code}, wanted {boolIf want "0" "not 0"}\n{textSlice out 0 2200}{textSlice err 0 600}" (k (boolAnd ok (boolIf want (isZero code) (boolNot (isZero code))))))

-- 3. The same scores: SHA256.txt of the site, with its two directories replaced by those of A3, has the lines of the recorded SHA256.txt and no other line.
def asA3 : SiteRoot -> ScoredArm -> Text -> Text := fun (s : SiteRoot) (a : ScoredArm) (t : Text) => textReplace (runsIn s a) (runsOf armA3) (textReplace (scoresIn s a) (scoresOf armA3) t)
def onlyIn : Text -> Text -> List Text := fun (these those : Text) => filter (fun (l : Text) => boolNot (boolOr (textEq l "") (member (textLines those) l))) (textLines these)
def sameSums : SiteRoot -> ScoredArm -> Continue -> Continue := fun (s : SiteRoot) (a : ScoredArm) (k : Continue) (ok : Bool) => withLong (command ["/bin/cat", "{scoresIn s a}/SHA256.txt"]) (fun (code : Nat) (new _ : Text) => withLong (command ["/bin/cat", "{scoresOf armA3}/SHA256.txt"]) (fun (_ : Nat) (old _ : Text) => told "SHA256.txt: {shownNat (listLen (textLines new))} lines, recorded: {shownNat (listLen (textLines old))}. Only new: [{textJoin "\n" (onlyIn (asA3 s a new) old)}] Only recorded: [{textJoin "\n" (onlyIn old (asA3 s a new))}]" (k (boolAnd ok (boolAnd (isZero code) (isZero (listLen (listAppend (onlyIn (asA3 s a new) old) (onlyIn old (asA3 s a new))))))))))
def regressSite : SiteRoot := "{place}/regress"
def regress : Entry := entryOf 128000000 0 (newSite regressSite armA3 (fun (_ : List DevIssue) => scorer true (texts ["decide", "a3", "all", regressSite]) (sameSums regressSite armA3 (verdict "regress")) true)) onInt

-- 4. The trial of D: in SCORE.md, the row of each issue is there two times (A3 and D), and the two are equal.
def isTwice : List Text -> Bool := fun (xs : List Text) => boolAnd (intEq (natToInt (listLen xs)) 2) (isZero (listLen (filter (fun (l : Text) => boolNot (textEq l (option "" (fun (t : Text) => t) (listGet xs 0)))) xs)))
def rowsFor : Text -> DevIssue -> List Text := fun (t : Text) (i : DevIssue) => filter (textStartsWith "| {first i} |") (textLines t)
def withScore : SiteRoot -> (Text -> Continue) -> Continue := fun (s : SiteRoot) (k : Text -> Continue) (ok : Bool) => withLong (command ["/bin/cat", "{scoresIn s armD}/SCORE.md"]) (fun (_ : Nat) (t _ : Text) => k t ok)
def sameRows : SiteRoot -> List DevIssue -> Continue -> Continue := fun (s : SiteRoot) (xs : List DevIssue) (k : Continue) => withScore s (fun (t : Text) (ok : Bool) => told "rows:\n{textJoin "\n" (bind xs (rowsFor t))}" (k (boolAnd ok (isZero (listLen (filter (fun (i : DevIssue) => boolNot (isTwice (rowsFor t i))) xs))))))
def trialSite : SiteRoot := "{place}/trial"
def trial : Entry := entryOf 128000000 0 (newSite trialSite armD (fun (xs : List DevIssue) => scorer true (texts ["decide", "d", "all", trialSite]) (sameSums trialSite armD (scorer true (texts ["score", "d", trialSite]) (sameRows trialSite xs (verdict "trial")))) true)) onInt

-- 5. The stops, and the answers that are results with 0 claims.
def missingSite : SiteRoot := "{place}/missing"
def notMade : Text -> Continue -> Continue := fun (p : Text) (k : Continue) (ok : Bool) => withLong (command ["/bin/test", "-e", p]) (fun (code : Nat) (_ _ : Text) => told "{p}: {boolIf (isZero code) "EXISTS" "not made"}" (k (boolAnd ok (boolNot (isZero code)))))
def missed : Continue -> Script ExitCode := fun (k : Continue) => newSite missingSite armD (fun (_ : List DevIssue) => withLong (command ["/bin/rm", "{runsIn missingSite armD}/georust-wkt-169/model.json"]) (fun (_ : Nat) (_ _ : Text) => scorer false (texts ["decide", "d", "all", missingSite]) (notMade "{missingSite}/evidence" k) true))
def mixedSite : SiteRoot := "{place}/mixed"
def mixedFile : Text -> Text := fun (f : Text) => "{runsIn mixedSite armD}/{f}"
def hasLine : Text -> Text -> Bool := fun (t start : Text) => boolNot (isZero (listLen (filter (textStartsWith start) (textLines t))))
def mustHave : List Text := texts ["| image-rs-image-2693 | NOT COMPLETE JSON | 0 | 0 | 0 | 0 | 0 |", "- image-rs-image-2693: NO COMPLETE ANSWER: the answer is not complete JSON", "| ron-rs-ron-599 | complete | 0 | 0 | 0 | 0 | 0 |", "| paupino-rust-decimal-829 | NOT COMPLETE JSON | 0 | 0 | 0 | 0 | 0 |", "- paupino-rust-decimal-829: NO COMPLETE ANSWER: the run ended at its time limit"]
def isChanged : DevIssue -> Bool := fun (i : DevIssue) => member (texts ["image-rs-image-2693", "ron-rs-ron-599", "paupino-rust-decimal-829"]) (first i)
def mixedShown : Continue -> Continue := fun (k : Continue) => withScore mixedSite (fun (t : Text) (ok : Bool) => told "lines that are not in SCORE.md: [{textJoin "\n" (filter (fun (l : Text) => boolNot (hasLine t l)) mustHave)}]; ron-rs-ron-599 named as no answer: {boolIf (hasLine t "- ron-rs-ron-599:") "YES" "no"}" (k (boolAnd ok (boolAnd (isZero (listLen (filter (fun (l : Text) => boolNot (hasLine t l)) mustHave))) (boolNot (hasLine t "- ron-rs-ron-599:"))))))
def changedInput : Continue -> Continue := fun (k : Continue) (ok : Bool) => save (mixedFile "ron-rs-ron-599/model.json") "\{}" (scorer false (texts ["decide", "d", "ron-rs-ron-599", mixedSite]) k ok)
def mixed : Continue -> Script ExitCode := fun (k : Continue) => newSite mixedSite armD (fun (xs : List DevIssue) => withLong (command ["/bin/cat", mixedFile "image-rs-image-2693/model.json"]) (fun (_ : Nat) (t _ : Text) => save (mixedFile "image-rs-image-2693/model.json") (textSlice t 0 40) (save (mixedFile "ron-rs-ron-599/model.json") "\{\"claims\":[]}" (save (mixedFile "paupino-rust-decimal-829/run.txt") "{timeLimitText}\n" (scorer true (texts ["decide", "d", "all", mixedSite]) (scorer true (texts ["score", "d", mixedSite]) (mixedShown (sameRows mixedSite (filter (fun (i : DevIssue) => boolNot (isChanged i)) xs) (changedInput k)))) true)))))
def wrongWords : Continue -> Continue := fun (k : Continue) => scorer false (texts ["decide", "d", "no-such-issue", mixedSite]) (scorer false (texts ["decide", "d", "all", "relative/site"]) (scorer false (texts ["score", "x"]) k))
def stops : Entry := entryOf 128000000 0 (missed (fun (ok : Bool) => mixed (fun (more : Bool) => wrongWords (verdict "stops") (boolAnd ok more)))) onInt
```

## Next commands, in this order
1. Find the time limit text (`errgrep "def started :" W`), correct `s4-ab-arm.lang`, put in the edits of score and test.
2. `L run W/s4-ab-site-test.lang laws` must pass before the others: it runs only `langc check`.
3. `L run W/s4-ab-site-test.lang regress`, then `trial`, then `stops`. Start none of them while `s4-ab-score.lang` has no SITE argument.

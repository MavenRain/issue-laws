# HANDOFF-big: one large header does NOT fit in one langc process (FAULT)
Made-up crates only. Script: S/s6-big.lang, S = /private/tmp/claude-501/s/111893687596/scratchpad. s5-compile.lang and the test file were not changed.
Size = functions x inputs. good: f1 has no PartialEq, f2 to f4 have other types. wrong: good with a type error in each closure. same: all u8 to u8, so no pair has a type error. long/short: the input text.
- FITS, exit 1, `own-crate-14: COMPILES WITHOUT same_as: f1`: good long 3x1 113 program lines 15.2 s; 2x3 158 lines 10.7 s; 4x1 188 lines 10.2 s; 3x2 218 lines 11.4 s.
- FITS, exit 0, `own-crate-14: COMPILES`: same long 6x3 1178 lines 10.7 s.
- RUN_OOM, exit 125, no result line, good long: 5x1 283 lines 16.0 s; 3x3 323 lines 12.5 s; 4x2 368 lines 12.8 s; 4x3 548 lines 12.0 s; 5x3 833 lines 15.1 s; 6x3 1178 lines 13.7 s; 8x3 2048 lines 13.8 s.
- RUN_OOM, exit 125, no result line, others: good short 6x3 1178 lines 11.6 s, 8x3 2048 lines 22.5 s; wrong long 4x3 548 lines 13.9 s; wrong short 6x3 1178 lines 19.4 s; same long 8x3 2048 lines 16.6 s.
- Message: `langc: RUN_OOM: oneAt: the arena limit is reached`. It names only the entry `oneAt`. In the search runs compile.rs still had all pieces, so the stop came before the text of a second build was written.
- Smallest that fails, of those tried: 5x1 (283 lines). 3x2 (218 lines) fits. 2x4 and 2x5 were not tried. `showAt` had room for each size.
- The statrs header (1181 lines) is as long as 6x3 here. 6x3 fits only when no pair has a type error. Cause not found: compiler output and program length both seem to count.
- Read in the code, not run: in `all` such a child gives no result, so the run stops at that issue and RUNNING stays.
NOT DONE (the agent budget hook stopped the work): wrong 8x3 was not run, so there is no number for the second case at full size. The entry `big` was not run. The two `RUNNING and target` lines below were not checked; the other lines passed the check in s6-big.lang.
NOT CLEANED: run S/s6-big.lang, entry `clean`, args S/s6-big-root (deletes RUNNING and the two `target` directories).
Text to add before `smallCases`. Then add `  bigCases r,` after `  pairCases r,` in smallCases (main runs it), and put the last line (`big`) at the end of the file. Red until the script is repaired.
```
-- 6g. One large header in one process. 14 has F functions with I long inputs each: f1 gives a value without PartialEq, f2 to f4 have other types, the others are u8 to u8. 15 is the same header with a type error in each closure.
def BigSize : Type 0 := Prod Int Int
def BigText : Type 0 := Prod RustText RustText
def bigText : BigText := pair "1_u8, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60" "a long line of made-up words for the input of a function that reads text, with no meaning and no end, so that each piece of the program has a long line, as a real header can have when a model writes its inputs in full"
def numbersTo : Int -> List Int := fun (last : Int) => fold (fun (x : Int) (rest : Bool -> List Int) (stop : Bool) => boolIf stop (issueNumbers []) (cons x (rest (intEq x last)))) (fun (_ : Bool) => issueNumbers []) crateNumbers (intEq last 0)
def bigFaults : BigSize -> Text := fun (s : BigSize) => textJoin "; " (bind (numbersTo (first s)) (fun (n : Int) => bind (rustTexts ["never_panics", "same_as"]) (fun (form : Text) => map (fun (i : Int) => "f{intToText n} input {intToText i} ({form})") (numbersTo (second s)))))
def lawBigFaults : Path (Prod (List Int) Text) (pair (numbersTo 3) (bigFaults (pair 2 2))) (pair (issueNumbers [1, 2, 3]) "f1 input 1 (never_panics); f1 input 2 (never_panics); f1 input 1 (same_as); f1 input 2 (same_as); f2 input 1 (never_panics); f2 input 2 (never_panics); f2 input 1 (same_as); f2 input 2 (same_as)") := refl
def bigClosure : BigText -> RustText -> Int -> RustText := fun (t : BigText) (a : RustText) (n : Int) => option "|n: u8| double({a}).wrapping_add(n).wrapping_add([{first t}].iter().copied().fold({intToText n}, u8::wrapping_add))" (fun (x : RustRow) => second x) (rowOf (rustRows [pair 1 "|n: u8| made_up::plain(double({a}).wrapping_add(n))", pair 2 "|n: u8| usize::from(double({a}).wrapping_add(n))", pair 3 "|v: Vec<u8>| usize::from(double({a})).wrapping_add(v.len())", pair 4 "|s: &str| usize::from(double({a})).wrapping_add(s.len())"]) n)
def bigInput : BigText -> Int -> Int -> RustText := fun (t : BigText) (n i : Int) => option "start.wrapping_add([{first t}].iter().copied().fold({intToText i}, u8::wrapping_add))" (fun (x : RustRow) => second x) (rowOf (rustRows [pair 3 "vec![{first t}, {intToText i}]", pair 4 "\"{second t} {intToText i}\""]) n)
def bigObject : BigText -> BigSize -> RustText -> IssueNumber -> JsonText := fun (t : BigText) (s : BigSize) (a : RustText) (k : IssueNumber) => objectJson k madeUp goodImport goodBlock (map (fun (n : Int) => entryJson "f{intToText n}" (bigClosure t a n) (map (bigInput t n) (numbersTo (second s)))) (numbersTo (first s)))
def bigHeaderJson : BigText -> BigSize -> JsonText := fun (t : BigText) (s : BigSize) => jsonList (map (fun (k : IssueNumber) => boolIf (intEq k 14) (bigObject t s "2" k) (boolIf (intEq k 15) (bigObject t s "\"x\"" k) (goodObject k))) crateNumbers)
def bigSize : BigSize := pair 8 3
def bigCases : Root -> Step := fun (r : Root) => putText (headerFile r) (bigHeaderJson bigText bigSize) (inOrder (steps [
  longRun "one large header fits in one process" (compileRun (command ["oneAt", r, "1", "own-crate-14"])) 1 (counts [pair "own-crate-14: COMPILES WITHOUT same_as: f1\n" 1, pair "RUN_OOM" 0]),
  tryRun "RUNNING and target of 14 are deleted" (command ["/bin/rm", "-rf", runningFile r, "{crateDir r 14}/harness-compile/target"]) 0 (counts []),
  longRun "a type error in each closure of a large header" (compileRun (command ["oneAt", r, "1", "own-crate-15"])) 1 (counts [pair "own-crate-15: HEADER FAULT: {bigFaults bigSize}\n" 1, pair "RUN_OOM" 0]),
  tryRun "RUNNING and target of 15 are deleted" (command ["/bin/rm", "-rf", runningFile r, "{crateDir r 15}/harness-compile/target"]) 0 (counts [])]))
def big : Entry := entryOf 1000000000 0 (withRoot (fun (_ : List Bytes) (r : Root) => suiteOf bigCases r)) onInt
```

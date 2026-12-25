# Definitions for the runner of arm D, copied by a script on 2026-12-24. One line is one definition. Do not read their files.

## s4-a3-run.lang (exit 0)
def good : Script ExitCode := ended (exitCodeOf 0)
def namesOf : List DevIssue -> List IssueName := fun (xs : List DevIssue) => map (fun (i : DevIssue) => first i) xs
def frozenOk : Script ExitCode -> Script ExitCode := fun (next : Script ExitCode) => mustPass (sums "arm-a3/FROZEN.txt") (told "the frozen files have the frozen hashes" next)
def requestsOk : List DevIssue -> Script ExitCode -> Script ExitCode := fun (xs : List DevIssue) (next : Script ExitCode) => fold requestOk (told "the saved requests have the saved hashes" next) xs
def oneTry : Attempts := command ["1"]
def quietUnder : CentiLoad -> Attempts -> Gate := fun (limit : CentiLoad) (tries : Attempts) (go : UptimeText -> Script ExitCode) (_ : Script ExitCode) => fold (fun (_ : Text) (rest : Script ExitCode) => withUptime (fun (u : UptimeText) => boolIf (isBelow limit (loadOf u)) (go u) (told "not quiet: {textTrim u}" (withLong (command ["/bin/sleep", "60"]) (fun (_ : Nat) (_ _ : Text) => rest))))) (failed "STOP: the load did not go below the limit of {intToText limit} (load times 100), so the model does not start") tries
def JqFilter : Type 0 := Text
def isSchema : FilePath -> Script ExitCode -> Script ExitCode := fun (p : FilePath) (next : Script ExitCode) => withLong (command ["/usr/bin/jq", "-r", objectFilter, p]) (fun (code : Nat) (out err : Text) => boolIf (isZero code) (told "schema: correct JSON, kinds: {textTrim out}" next) (failed "STOP: {p} is not a correct schema: {err}"))
def sized : List FilePath -> Script ExitCode -> Script ExitCode := fun (ps : List FilePath) (next : Script ExitCode) => withLong (listAppend (command ["/usr/bin/wc", "-c"]) ps) (fun (code : Nat) (out err : Text) => boolIf (isZero code) (told "bytes:\n{out}" next) (failed "STOP: {err}"))
def filtered : Command -> (Text -> Script ExitCode) -> Script ExitCode := fun (args : Command) (k : Text -> Script ExitCode) => withLong (listAppend (command ["/usr/bin/jq"]) args) (fun (code : Nat) (out err : Text) => boolIf (isZero code) (k out) (failed "STOP: jq: {err}"))
def controlled : FilePath -> Script ExitCode -> Script ExitCode := fun (p : FilePath) (next : Script ExitCode) => filtered (command ["-r", controlFilter, p]) (fun (out : Text) => boolIf (textEq (textTrim out) "[false,true]") (told "control: another limit is found, another list is not a difference" next) (failed "STOP: the control of the comparison gives {out}"))
def wholeSchema : FilePath -> FilePath -> Script ExitCode -> Script ExitCode := fun (a b : FilePath) (next : Script ExitCode) => withLong (command ["/usr/bin/cmp", "-s", a, b]) (fun (code : Nat) (_ _ : Text) => told "the whole schema file: {either (fun (_ : Unit) => "equal, byte for byte") (fun (_ : Unit) => "different") (comparedOf code)}" next)
def ComparedRow : Type 0 := Prod IssueName ComparedIssue
def noComparedRows : List ComparedRow := nil
def concluded : RowsStep := fun (rows : List ComparedRow) => told (textJoin "\n" (map rowText rows)) (boolIf (allTrue (map (fun (r : ComparedRow) => onlyLists (second r)) rows)) (told "compare: no difference outside the lists, {shownNat (listLen rows)} issues" good) (failed "compare: an issue has a difference outside the lists"))

## s4-c-run.lang (exit 0)
def withPlan : (List DevIssue -> Script ExitCode) -> Script ExitCode := fun (k : List DevIssue -> Script ExitCode) => withLong selectionRows (fun (_ : Nat) (out _ : Text) => boolIf (intEq (natToInt (listLen (planOf (textLines out)))) 6) (k (planOf (textLines out))) (failed "STOP: the plan must have 6 development issues"))
def RunInput : Type 0 := Prod PromptPath SchemaPath
def InputOf : Type 0 := DevIssue -> (RunInput -> Script ExitCode) -> Script ExitCode
def RunCommand : Type 0 := SchemaPath -> PromptPath -> Command
def oneRun : Gate -> InputOf -> RunCommand -> Duration -> RunRoot -> DevIssue -> Script ExitCode -> Script ExitCode := fun (gate : Gate) (inputOf : InputOf) (commandOf : RunCommand) (limit : Duration) (root : RunRoot) (i : DevIssue) (next : Script ExitCode) => gate (fun (before : UptimeText) => withLong (command ["/bin/mkdir", "{root}/{first i}"]) (fun (code : Nat) (_ err : Text) => boolIf (isZero code) (inputOf i (intoDir commandOf limit "{root}/{first i}" before next)) (told "== {first i}: NOT RUN, no new run directory: {err}" next))) (told "== {first i}: NOT RUN, the machine did not become quiet" next)
def copies : RunCommand := fun (_ : SchemaPath) (p : PromptPath) => command ["/bin/cat", p]
def fails : RunCommand := fun (_ : SchemaPath) (_ : PromptPath) => command ["/usr/bin/false"]
def sameOut : RunRoot -> DevIssue -> Script ExitCode -> Script ExitCode := fun (root : RunRoot) (i : DevIssue) (next : Script ExitCode) => mustPass (command ["/usr/bin/cmp", "{root}/{first i}/prompt.txt", "{root}/{first i}/model.json"]) next
def absent : Text -> Script ExitCode -> Script ExitCode := fun (p : Text) (next : Script ExitCode) => mustPass (command ["/bin/test", "!", "-e", p]) next
def tenSeconds : Duration := durationOf 10000000000
def theModel : RunCommand := fun (s : SchemaPath) (p : PromptPath) => map utf8 (modelCmd s p)

## s4-a3-rules.lang (exit 0)
def IssueName : Type 0 := Text
def FilePath : Type 0 := Text
def Folder : Type 0 := Text
def RequestPart : Type 0 := Sum Unit (Sum Unit Unit)
def promptPart : RequestPart := inl unit
def schemaPart : RequestPart := inr (inl unit)
def sumsPart : RequestPart := inr (inr unit)
def partName : RequestPart -> Text := fun (p : RequestPart) => either (fun (_ : Unit) => "prompt.txt") (fun (r : Sum Unit Unit) => either (fun (_ : Unit) => "schema.json") (fun (_ : Unit) => "SHA256.txt") r) p
def requestFile : IssueName -> RequestPart -> FilePath := fun (n : IssueName) (p : RequestPart) => "{requestDir n}/{partName p}"
def Compared : Type 0 := Sum Unit Unit
def comparedOf : Nat -> Compared := fun (code : Nat) => boolIf (intEq (natToInt code) 0) equalPart otherPart
def commandFor : Folder -> Command := fun (d : Folder) => map utf8 (modelCmd "{d}/schema.json" "{d}/prompt.txt")
def commandLine : Command -> Text := fun (c : Command) => textJoin " " c

## s4-a3-one.lang (exit 0)
def writeOnce : FilePath -> Text -> Script ExitCode -> Script ExitCode := fun (p t : Text) (next : Script ExitCode) => withLong (command ["/bin/test", "-e", p]) (fun (code : Nat) (_ _ : Text) => boolIf (isZero code) (reading p (fun (old : Text) => acted p t next (actFor t (some old)))) (acted p t next (actFor t notSaved)))

## s4-b-one.lang (exit 0)
def hashesOf : List FilePath -> (SumsText -> Script ExitCode) -> Script ExitCode := fun (ps : List FilePath) (k : SumsText -> Script ExitCode) => withLong (listAppend (command ["/usr/bin/shasum", "-a", "256"]) ps) (fun (code : Nat) (out err : Text) => boolIf (isZero code) (k out) (failed "STOP: {err}"))

## s4-guard.lang (exit 0)
def DevIssue : Type 0 := IssueRef

## s4-rerun.lang (exit 0)
def UptimeText : Type 0 := Text
def CentiLoad : Type 0 := Int
def quietBelow : CentiLoad := 800
def loadOf : UptimeText -> Option Load := fun (t : UptimeText) => bind (centiOf (loadPart t 0)) (fun (a : CentiLoad) => bind (centiOf (loadPart t 1)) (fun (b : CentiLoad) => bind (centiOf (loadPart t 2)) (fun (c : CentiLoad) => loadOfThree a b c)))
def isQuiet : Option Load -> Bool := fun (l : Option Load) => option false (fun (x : Load) => intLt (first x) quietBelow) l

## s4-run2.lang (exit 0)
def attempts : List Text := command ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20"]

## s4-claims-gate.lang (exit 0)
def isZero : Nat -> Bool := fun (n : Nat) => intEq (natToInt n) 0
def shownNat : Nat -> Text := fun (n : Nat) => intToText (natToInt n)

## s4-e-run.lang (exit 0)
def Gate : Type 0 := (UptimeText -> Script ExitCode) -> Script ExitCode -> Script ExitCode
def seconds : (Text -> Script ExitCode) -> Script ExitCode := fun (k : Text -> Script ExitCode) => withLong (command ["/bin/date", "+%s"]) (fun (_ : Nat) (out _ : Text) => k (textTrim out))

## s4-a3-blocks.lang (exit 0)
def allSaved : FormTable -> IssueText -> Bool := fun (t : FormTable) (s : IssueText) => allTrue (map (isSaved t) (blockCodes s))
def reading : Text -> (Text -> Script ExitCode) -> Script ExitCode := fun (p : Text) (k : Text -> Script ExitCode) => withLong (command ["/bin/cat", p]) (fun (code : Nat) (out _ : Text) => boolIf (intEq (natToInt code) 0) (k out) (failed "cannot read {p}"))
def withIssue : (IssueId -> Text -> Script ExitCode) -> Script ExitCode := fun (k : IssueId -> Text -> Script ExitCode) => scriptBind (List Bytes) ExitCode argv (fun (args : List Bytes) => option (failed "usage: ENTRY ISSUE [BLOCK]") (fun (b : Bytes) => boolIf (member development (utf8 b)) (k (utf8 b) (option "" utf8 (listGet args 1))) (failed "not a development issue")) (listGet args 0))

## s4-laws.lang (exit 0)
def told : Text -> Script ExitCode -> Script ExitCode := fun (t : Text) (next : Script ExitCode) => scriptBind Unit ExitCode (say t) (fun (_ : Unit) => next)
def mustPass : Command -> Script ExitCode -> Script ExitCode := fun (c : Command) (next : Script ExitCode) => withLong c (fun (code : Nat) (out err : Text) => told "$ {textJoin " " c}\n{out}{err}[exit {intToText (natToInt code)}]" (boolIf (intEq (natToInt code) 0) next (failed "STOP")))

## s3-fetch.lang (exit 0)
def work : Text := "/Users/oobi/Documents/issue-laws-work"
def langc : Text := "/Users/oobi/Documents/errand-lang/build/langc"
def withLong : Command -> (Nat -> Text -> Text -> Script ExitCode) -> Script ExitCode := fun (c : Command) (k : Nat -> Text -> Text -> Script ExitCode) => option (failed "bad command") (fun (sp : CmdSpec) => scriptBind ProcResult ExitCode (procRun sp b"") (fun (r : ProcResult) => fold (fun (code : Nat) (out err : Bytes) => k code (utf8 out) (utf8 err)) (fun (_ : Nat) (_ _ : Bytes) => failed "killed by a signal: {textJoin " " c}") (fun (_ : FsErr) => failed "cannot start: {textJoin " " c}") (fun (_ _ : Bytes) => failed "timed out: {textJoin " " c}") (failed "over the output cap: {textJoin " " c}") r)) (cmdSpec (map textToBytes c) (durationOf 220000000000) 400000 100000)

## s2-select.lang (exit 0)
def Command : Type 0 := List Text
def command : List Text -> Command := fun (xs : List Text) => xs
def onInt : Interrupt -> Script ExitCode := fun (_ : Interrupt) => exit ExitCode (exitCodeOf 130)
def ended : ExitCode -> Script ExitCode := fun (c : ExitCode) => scriptPure ExitCode c
def failed : Text -> Script ExitCode := fun (s : Text) => scriptBind Unit ExitCode (say s) (fun (_ : Unit) => ended (exitCodeOf 1))
def save : Text -> Text -> Script ExitCode -> Script ExitCode := fun (p t : Text) (next : Script ExitCode) => option (failed "bad path") (fun (fp : FsPath) => scriptBind (Result FsErr Unit) ExitCode (fsWrite fp (textToBytes t)) (fun (r : Result FsErr Unit) => resultCase FsErr Unit (Script ExitCode) (fun (_ : FsErr) => failed "cannot write {p}") (fun (_ : Unit) => next) r)) (fsPath (textToBytes p))
def makeDir : Text -> Script ExitCode -> Script ExitCode := fun (p : Text) (next : Script ExitCode) => option (failed "bad path") (fun (fp : FsPath) => scriptBind (Result FsErr Unit) ExitCode (fsMkdir fp true) (fun (_ : Result FsErr Unit) => next)) (fsPath (textToBytes p))

## issue-laws.lang (exit 0)
def IssueText : Type 0 := Text
def texts : List Text -> List Text := fun (xs : List Text) => xs
def has : Text -> Text -> Bool := fun (hay needle : Text) => option false (fun (_ : Nat) => true) (textFind needle hay)
def allTrue : List Bool -> Bool := fun (xs : List Bool) => fold (fun (b a : Bool) => boolAnd b a) true xs
def member : List Text -> Text -> Bool := fun (xs : List Text) (t : Text) => anyTrue (map (textEq t) xs)
def modelBlob : Text := "/Users/oobi/.ollama/models/blobs/sha256-85e4a5b7b8ef0e48af0e8658f5aaab9c2324c76c1641493f4d1e25fce54b18b9"

## s4-d-set-check.lang (exit 0)
def verdict : Bool -> Text := fun (b : Bool) => boolIf b "PASS" "FAIL"
def examplesDir : DirPath := "{work}/evidence/s2/arm-d/examples"
def loaded : DirPath -> List ExampleName -> (List Example -> Script ExitCode) -> Script ExitCode := fun (dir : DirPath) (ns : List ExampleName) (next : List Example -> Script ExitCode) => fold (fun (n : ExampleName) (rest : List Example -> Script ExitCode) (done : List Example) => reading "{dir}/{n}/issue.md" (fun (i : IssueText) => reading "{dir}/{n}/answer.json" (fun (a : AnswerText) => rest (listAppend done (cons (exampleOf n i a) noExamples))))) next ns noExamples

## s4-d-set-rules.lang (exit 0)
def ExampleName : Type 0 := Text
def Example : Type 0 := Prod ExampleName (Prod IssueText AnswerText)
def byteCount : Text -> ByteCount := fun (s : Text) => natToInt (bytesLen (textToBytes s))
def NumberedLine : Type 0 := Prod LineNo SourceLine
def numberedList : List SourceLine -> List NumberedLine := fun (xs : List SourceLine) => fold (fun (l : SourceLine) (k : LineNo -> List NumberedLine) (n : LineNo) => cons (numberedLine n l) (k (intAdd n 1))) (fun (_ : LineNo) => noNumbered) xs 1

## s4-d-rules.lang (exit 0)
def ExampleName : Type 0 := Text
def OrderText : Type 0 := Text
def OrderList : Type 0 := List ExampleName
def ShotNames : Type 0 := Prod ExampleName (Prod ExampleName ExampleName)
def ShotExamples : Type 0 := Prod Example (Prod Example Example)
def ScoredName : Type 0 := Prod ExampleName Similarity
def Scores : Type 0 := List ScoredName
def NearFault : Type 0 := Sum Unit (Sum Unit (Sum Unit Unit))
def Nearest : Type 0 := Sum NearFault ShotNames
def Prompt : Type 0 := PromptText
def PromptFault : Type 0 := Sum Unit (Sum Unit Unit)
def Built : Type 0 := Sum PromptFault Prompt
def loadLimitD : CentiLoad := 1000
def isQuietD : UptimeText -> Bool := fun (t : UptimeText) => isBelow loadLimitD (loadOf t)
def orderOf : OrderText -> Option OrderList := fun (t : OrderText) => checkedOrder (textLines t)
def nearest : OrderList -> Scores -> Nearest := fun (o : OrderList) (xs : Scores) => nearestIn o xs (namesOf xs)
def examplesFor : List Example -> ShotNames -> Option ShotExamples := fun (xs : List Example) (s : ShotNames) => bind (exampleFor xs (first s)) (fun (c : Example) => bind (exampleFor xs (first (second s))) (fun (b : Example) => map (fun (a : Example) => shotsFarToNear c b a) (exampleFor xs (second (second s)))))

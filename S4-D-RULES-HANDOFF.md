# S4 arm D: pure rules, hand-off (2026-12-24)

State: `langc check --json s4-d-rules-laws.lang` gives ok true, typed 897 of 897 (exit 0). 19 laws. Nothing staged, nothing run on a model.

Files
- s4-d-rules.lang (rules), s4-d-rules-laws.lang (laws)
- evidence/s2/arm-d/red-rules.json: stub bodies, ok false, PATH_END at lawPlace
- evidence/s2/arm-d/green-rules.json: real bodies, ok true

Limit of the red record: the checker stops at the first refusal. Thus only lawPlace was seen to refuse with stubs. The other 18 laws were not tested against a wrong body.

Exports for the runner
- promptD : Prompt -> ShotExamples -> Built (Built = Sum PromptFault Prompt)
- withoutBlock : Prompt -> Option Prompt
- nearest : OrderList -> Scores -> Nearest (Scores = List (Prod ExampleName Similarity))
- examplesFor : List Example -> ShotNames -> Option ShotExamples
- orderOf : OrderText -> Option OrderList
- nearText : IssueText -> EmbedText, nearTextWithin : CharCount -> IssueText -> EmbedText (CharCount = Nat)
- loadLimitD : CentiLoad (1000), isQuietD : UptimeText -> Bool

Facts found
- `numbered`: a blank line gives `2:` with no space after it. One final newline adds no line. The empty text gives the empty text.
- textSlice counts characters, not bytes (laws with a 2-byte letter).

Changes to the draft laws
- lawBackslash: the draft refused a backslash in the A3 prompt. The task has this fault for the block only. Now the prompt is built and that part does not change.
- lawShotText: the draft cut the final newline of the issue before `numbered`. Now `numbered` gets the text as it is, as for a real issue.
- lawNumbers and lawShotText: my first expected texts had `2: `. The check showed `2:`, and I corrected the laws to the behavior of `numbered`.
- lawMarkInside: now also `<|` alone and `|>` alone.
- Removed: lawNearText (ranked file, shownNear, readNear) and the path names of the draft. They are not in the task. The drafts folder has them.

Decisions to know
- An example issue is not sanitized: a mark in it is a fault (markInside). A mark of the block in an example, or an A3 prompt with a block already, is also markInside.
- An A3 prompt with a backslash passes. The runner has no --no-escape, so the runner step must treat this.
- If line 1 is empty and line 2 is longer than the limit, nearText gives the empty text (the literal rule).
- With several faults, `nearest` reports in this order: doubleName, strangeName, missingScore, fewExamples.

Not checked: the 12 real examples and ORDER.txt, a real issue, prompt length against the model context, lines with spaces at the end in `numbered`.

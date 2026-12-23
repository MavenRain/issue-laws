# Arm E, 8 development issues, marks (2026-12-23)

One run for each issue. Same model command as arm A without the schema, `-n 2400`, limit 900 s. Runs: `out/s4-e/NAME/`. Gate: `TABLE.md`, `gate/`.
Marks follow the frozen rule in `expected/s2-README.md`, made by Claude and not blind. An emitted law is a law of a legal program.
The hash of `expected/s2-expected.json` was compared with `evidence/s2/issues/SHA256.txt` on 2026-12-23: the same.

## Score

| issue | end | wall s | definitions | emitted | match | line error | duplicate | allowed | unclear | wrong | extra | expected found |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ron#599 | program NOT legal | 67 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 of 1 |
| geo#1605 | program NOT legal | 77 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 of 1 |
| image#2693 | token limit, NOT legal | 398 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 of 1 |
| rust-decimal#829 | program NOT legal | 116 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 of 5 |
| quick-xml#1074 | program NOT legal | 41 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 of 1 |
| wkt#169 | program NOT legal | 73 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 of 3 |
| synthetic | program NOT legal | 68 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| bytesize#212 | program NOT legal | 99 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

- 6 new issues: recall 0 of 12. Precision: no legal law, thus no value (0 of 0). This is not 0 percent.
- Legal rate: 0 of 8 programs (primary), 0 of 23 definitions alone (secondary).
- Useful rate: not applicable, 0 legal laws. No crate was built.
- Laws that are legal only alone: none. That table is empty.

## Causes, tested on copies (`CAUSES.md`, `causes/`, script `s4-e-causes.lang`)
Test 1 adds the missing closing parentheses at the end of the law. Test 2 renders the same byte strings again with the renderer of arm A.

| cause | laws | test 1: legal | test 2: legal |
|---|---|---|---|
| a byte string closes too late and encloses the next one | 16 | 0 | 16 |
| the only byte string lacks its final closing parenthesis (quick-xml) | 1 | 1 | 1 |
| `Returns` without a VALUE: 2 byte strings, 3 are necessary (rust-decimal, all 5) | 5 | 0 | not readable |
| the byte list repeats to the token limit (image) | 1 | 0 | not readable |

- Correction of `S4-E-RESUME4-PROMPT.md`: rust-decimal laws 0 and 1 do not have "parentheses at the wrong place". Their VALUE is missing.
  Laws 2 to 4 have this fault too, together with 2 missing parentheses. The other parentheses are not missing "at the end of the list" only:
  in 16 of 17 laws, a correction at the end does not make the law legal.
- Correcting parentheses made 17 definitions legal. The next table examines whether the decoded text matches the expected behavior.

## DIAGNOSTIC table. This is NOT a score
Question: would the law match an expected law if its text were spelled correctly? "Open" = the text is too damaged to decide.
Decoded texts: `DECODED.md` (script `s4-e-diag.lang`, it does not look at the parentheses). "Name right" and "value right" compare the decoded text
with the issue. The last two columns are the reading of Claude. "-" = the kind has no value, or the text has none.
No column counts single wrong ASCII codes: that needs a certain target text, and most laws do not have one.

| issue | law | line | kind | function or first text | arguments or second text | value | name right | value right | copied from the example | would it match | reason |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ron#599 | 0 | 36 | Fails | `ronTissedisteristerist` | `(Aussensterist` | - | no | - | no | no | line 36 is the current defect; E1 is `returns` |
| geo#1605 | 0 | 1 | Fails | `sivloteltenst` | `eptesten` | - | no | - | no | no | E1 is `returns` |
| geo#1605 | 1 | 3 | Returns | `sivloteltenst` | `eptesten` | `[0,2]` | no | no | no | no | the value is readable and it is the current defect (line 18), in the `wrong` list |
| image#2693 | 0 | 18 | Returns | `imartstemstertestertest...` (396) | - | - | no | - | no | open | kind and line are those of E1; no argument and no value before the cut |
| rust-decimal#829 | 0 | 1 | Returns | `tof52fles` | `f96fledefl` | missing | no | - | no | no | no value |
| rust-decimal#829 | 1 | 7 | Returns | `read_dial` | `"80x"` | missing | no | - | name and argument | no | no value; line of E1 |
| rust-decimal#829 | 2 | 8 | Returns | `read_dial` | `-87755675900000000` | missing | no | - | name | no | no value; line of E2, wrong number |
| rust-decimal#829 | 3 | 9 | Returns | `read_dial` | `3355554455665566` | missing | no | - | name | no | no value; line of E3, wrong number |
| rust-decimal#829 | 4 | 10 | Returns | `read_dial` | `1.00000000000000` | missing | no | - | name | no | no value; line of E4, wrong number |
| quick-xml#1074 | 0 | 1 | NeverPanics | `de_Tectes(` | - | - | no | - | no | open | the kind of E1, and line 1 states it; no sign of `trimmed` in the text |
| wkt#169 | 0 | 1 | Fails | `pottinl(1 2)` | `(3 4)` | - | no | - | no | no | the input of E1 is in the place of the function; `from_str` is absent |
| wkt#169 | 1 | 3 | Fails | `pottinl(1 2)` | `(3 4)` | - | no | - | no | no | same body as law 0 |
| wkt#169 | 2 | 9 | Fails | `pottinl(1 2)` | `))` | - | no | - | no | no | kind, line and input near E2, but the input is in the place of the function |
| wkt#169 | 3 | 10 | Fails | `pottinl(1 2)` | `(3 4)` | - | no | - | no | no | line of E3, but the same body as law 0 |
| wkt#169 | 4 | 11 | Fails | `pottinl(1 2)` | `(3 4)` | - | no | - | no | no | same body as law 0; line 11 is the end of the code block |
| synthetic | 0 | 5 | Fails | `pasterunes` | `()` | - | no | - | no | open | kind and line right; the argument in the text is `""` |
| synthetic | 1 | 7 | Returns | `pasterunes` | `1.5s.` | `durusses` | no | no | no | open | kind and line right; the value has 8 characters, `Duration::from_millis(1500)` has 27 |
| synthetic | 2 | 9 | RoundTrip | `pasterunes` | `pasterunes` | - | no | - | no | no | kind and line right, but the same function two times; the first must be `format_duration` |
| bytesize#212 | 0 | 8 | Returns | `frtsslibst` | `109899999` | `in24.LiB` | no | no | no | no | the value is near the current defect `1024.0 KiB`, not near `1.0 MiB` |
| bytesize#212 | 1 | 9 | Returns | `frtsslibst` | `999999999` | `1000.0kB` | no | no | no | no | the value is the current defect `1000.0 kB` without the space; `1.0 MB` is expected |
| bytesize#212 | 2 | 10 | Returns | `frtsslibst` | `109999999` | `1.0kB` | no | no | no | open | the number of `1.0 GiB`, but a different unit |
| bytesize#212 | 3 | 11 | Returns | `frtsslibst` | `109399999` | `1.0LB` | no | no | no | open | `1 MiB` is expected |
| bytesize#212 | 4 | 12 | Returns | `frtsslibst` | `109889999` | `1.LB` | no | no | no | no | line 12 is the end of the code block |

Counts, 23 definitions:
- Would match: 0 yes, 6 open, 17 no. In the 6 new issues (15 definitions): 0 yes, 2 open, 13 no.
- Function name right: 0 of 23. Value right: 0 of 7 values.
- Copied from the example of the prompt: 4 of 23 have the name `read_dial`, and 1 of these also has the argument `"80x"`.
- Current defect taken as the law: geo law 1 and bytesize law 1 (readable), ron law 0 (from its line), bytesize law 0 (probable).
- Same body as an earlier law: 3 (wkt laws 1, 3 and 4).
- Kind and cited line are those of an expected law for 7 of the 12 expectations: image E1, rust-decimal E1 to E4, wkt E2 and E3.
  This is weak evidence. The model cites lines in sequence, and it also cites 2 lines that only end a code block (wkt line 11, bytesize line 12).

## Comparison with arm A, in counts (6 new issues, n = 1 for each issue)

| measure | arm A | arm E |
|---|---|---|
| issues with a legal law file or program | 5 of 6 | 0 of 6 |
| legal files or programs among those produced | 5 of 5 | 0 of 6 |
| emitted laws | 8 | 0 |
| recall | 2 of 12 | 0 of 12 |
| precision | 2 of 8 | no legal law |
| useful | 0 of 8 (1 true but does not detect, 7 not evaluable) | not applicable, 0 legal laws |
| positive control | 12 of 12 expected laws useful | `control` of the gate gave the expected table |

With 8 issues, a difference is a reason for a test, not a result.

Arm A uses three first runs and three second runs (`evidence/s2/arm-a/MARKS.md`). geo#1605 produced no law file in arm A. It counts toward the six issues and contributes no file to the second row.
Synthetic and bytesize#212 (precision and recall only): arm E has no legal law. For arm A see "S2 progress" in `S2-PROMPT.md`.

The arms are different in more than one factor:

| | arm A | arm E |
|---|---|---|
| grammar (JSON schema with lists from the issue) | yes | no |
| who writes the repair-lang text | the renderer | the model, with ASCII codes |
| output limit | 900 tokens | 2400 tokens |
| time limit | 240 s | 900 s |
| proof that each law can be satisfied | yes | not asked |
| filter for contradictions and duplicates | yes | no |

## What arm E shows, and what it does not show
- It shows that this model, with this prompt, did not write a legal repair-lang program in 8 of 8 runs.
- Legal text alone is not sufficient: when the same strings are rendered again, 17 of 23 laws are legal, and 0 of 23 clearly match an expected law.
- It does NOT show that the model selects the wrong laws. The ASCII lists fail before that question. The diagnostic table is the only evidence about
  the selection, and it is weak.
- It does NOT show that a grammar is the cause of the difference: 6 factors are different.

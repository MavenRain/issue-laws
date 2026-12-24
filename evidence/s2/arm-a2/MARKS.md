# A2: arm A with a corrected contradiction filter, marks (2026-12-23)

**A2 is a development number, not a result.** The rule was written after the ron, image and geo cases were seen, and it changes only those three.
No model run. A2 reads the saved `model.json` of the 6 arm A runs (`out/s4-a`, `out/s4-a-run2`).
Marks follow the rule in `expected/s2-README.md`, made by Claude and not blind. An emitted law is a law that the filter kept.

## The rule (`s4-a2.lang`)
- `returns` and `fails` on one call: `returns` stays, `fails` is removed (reported, not emitted). Arm A removed both.
- Two `returns` with different values on one call: all claims on that call are removed, as in arm A.
- Known limit: if an issue says that a wrong input is accepted now, and the model selects the current value and also `fails`, A2 keeps the
  wrong law. None of the 6 issues has this case, so the limit has no measurement.

## Counts
| issue | claims | emitted A | emitted A2 | match | extra | wrong | expected found A | expected found A2 |
|---|---|---|---|---|---|---|---|---|
| ron#599 | 3 | 1 | 2 | 1 | 1 | 0 | 0 of 1 | 1 of 1 |
| rust-decimal#829 | 5 | 1 | 1 | 0 | 1 | 0 | 0 of 5 | 0 of 5 |
| quick-xml#1074 | 6 | 2 | 2 | 0 | 2 | 0 | 0 of 1 | 0 of 1 |
| geo#1605 | 2 | 0 | 1 | 0 | 1 | 0 | 0 of 1 | 0 of 1 |
| image#2693 | 3 | 1 | 2 | 1 | 1 | 0 | 0 of 1 | 1 of 1 |
| wkt#169 | 3 | 3 | 3 | 2 | 0 | 1 | 2 of 3 | 2 of 3 |

| | arm A | A2 |
|---|---|---|
| precision | 2 of 8 | 4 of 11 |
| recall | 2 of 12 | 4 of 12 |
| legal law files | 5 of 5 (geo had no law) | 6 of 6 |
| useful | 0 of 8 | 2 of 11 |
| true but does not detect | 1 of 8 | 1 of 11 |
| not evaluable | 7 of 8 | 8 of 11 |

No line error, duplicate, `allowed` or `unclear` law.

## The laws that A2 adds
| issue | line | law | mark | parent | fix | meaning |
|---|---|---|---|---|---|---|
| ron#599 | 21 | returns `ron::from_str::<u32>("0xAu32")` = `Ok(10)` | match E1 (rule 2: `0xAu32` is 10) | fail | pass | useful |
| image#2693 | 18 | returns `ImageFormat::from_mime_type("IMAGE/PNG")` = `Some(ImageFormat::Png)` | match E1 | fail | pass | useful |
| geo#1605 | 18 | returns `simplify_vw_idx(0.0)` = `[0, 1, 2]` | extra | not evaluable | not evaluable | not evaluable |

geo#1605: E1 has the call `line_string.simplify_vw_idx(0.0)`. Rule 1 permits a difference in white space, a `let` name, a path prefix and
a shown `unwrap`. It does not permit a missing receiver. The law does not contradict E1, thus "extra" and not "wrong".

The other 8 laws are the laws of arm A. The program compared line and body: 0 lost, and new laws only in the 3 issues above.
Their marks and measurements are in `../arm-a/MARKS.md` and `../arm-a/useful/USEFUL.md`. They were not built again.

## Checks
- `lawOutranked` refused before the implementation (`red-a2.json`). An earlier check stopped at a parse error and is not a RED record.
- All laws pass (`green-a2.json`, `green-fresh.json`). Each stub alone is refused: `outranked`, `decodedOf`, `freshIn` (`red/`).
- Replay control: with the filter of arm A, the same path gave the saved `prompt.txt` and `report.txt` again, byte for byte, 6 of 6.
- Useful-rate control: 12 of 12 expected laws fail on the parent and pass on the fix (`useful/TABLE-control.tsv`).
- The first useful-rate run stopped with RUN_OOM after the control. `newLaws` then used one child process for each issue.
- At the end, the hashes of the arm A records were the same (`SHA256.txt`, `SHA256-run2.txt`, `SHA256-run2-geo.txt`).

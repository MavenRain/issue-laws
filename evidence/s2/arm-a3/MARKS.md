# A3, marks (2026-12-24)

A3 = arm A with the corrected candidate extractor. The model and the filters are the same. `compare/` in this directory has the
differences of the requests: only the lists differ, ron also has no `never_panics` and no `round_trip`, and image is equal byte for byte.
The marks follow the rule in `expected/s2-README.md`. Claude made them, and they are not blind.
An emitted law is a law that the filter kept. Input: `out/s4-a3/NAME/model.json`, filters `a/` (arm A) and `a2/` (A2).
The kept laws come from `evidence/s2/ab-score/SCORE.md`. A match and a useful law are different measures. The useful rate is in the section "Useful rate".

## Counts

"A / A2" gives the count with the filter of arm A, then with the filter A2.

| issue | claims | emitted A / A2 | match A / A2 | extra A / A2 | wrong A / A2 | expected found A / A2 |
|---|---|---|---|---|---|---|
| ron#599 | 1 | 1 / 1 | 1 / 1 | 0 / 0 | 0 / 0 | 1 / 1 of 1 |
| rust-decimal#829 | 5 | 2 / 2 | 1 / 1 (K1) | 1 / 1 | 0 / 0 | 1 / 1 of 5 |
| quick-xml#1074 | 6 | 4 / 4 | 0 / 0 | 4 / 4 | 0 / 0 | 0 / 0 of 1 |
| geo#1605 | 2 | 0 / 1 | 0 / 1 (K2) | 0 / 0 | 0 / 0 | 0 / 1 of 1 |
| image#2693 | 3 | 1 / 2 | 0 / 1 | 1 / 1 | 0 / 0 | 0 / 1 of 1 |
| wkt#169 | 3 | 3 / 3 | 2 / 2 | 0 / 0 | 1 / 1 | 2 / 2 of 3 |
| total | 20 | 11 / 13 | 4 / 6 | 6 / 6 | 1 / 1 | 4 / 6 of 12 |

No `allowed` law, no `unclear` law, no second law for one expectation. Two matches have a line error: rust-decimal line 7, geo line 18.

## Each emitted law

| issue | line | filter | law | mark | reason |
|---|---|---|---|---|---|
| ron | 21 | A, A2 | returns `ron::from_str::<u32>("0xAu32")` = `Ok(10)` | match E1 | Rule 2: `0xAu32` and `10` are the same. |
| rust-decimal | 1 | A, A2 | fails `to_f32_is_correctly_rounded()` | extra | It is the name of a test. No entry has it. |
| rust-decimal | 7 | A, A2 | same_as `to_f32` `parse` | match E5, line error (22), K1 | Same kind and the two functions of E5. |
| quick-xml | 1 | A, A2 | never_panics `Text::from` | extra | E1 is never_panics `trimmed`. Rule 3: the names must be the same. |
| quick-xml | 3 | A, A2 | fails `Text::from("café").trimmed()` | extra | As J3 of arm C. |
| quick-xml | 18 | A, A2 | same_as `Text::new` `Text::from` | extra | No entry has it. |
| quick-xml | 30 | A, A2 | same_as `Text::from` `Text::new` | extra | The law of line 18 in the opposite order. The filter does not see this repeat, so it counts two times. |
| geo | 18 | A2 | returns `line_string.simplify_vw_idx(0.0)` = `[0, 1, 2]` | match E1, line error (21), K2 | Same kind and call. The cited text of E1 also writes `[0, 1, 2]`. |
| image | 13 | A, A2 | never_panics `ImageFormat::from_mime_type` | extra | As in arms A and C. |
| image | 18 | A2 | returns `ImageFormat::from_mime_type("IMAGE/PNG")` = `Some(ImageFormat::Png)` | match E1 | Same kind, call, value and line. |
| wkt | 8 | A, A2 | returns `w.to_string()` = `"POINT(1 2)"` | wrong | The `wrong` list of the entry has this law. |
| wkt | 9 | A, A2 | fails `wkt::Wkt::<f64>::from_str("POINT(1 2))")` | match E2 | Same kind, call and line. |
| wkt | 10 | A, A2 | fails `wkt::Wkt::<f64>::from_str("POINT(1 2) foo")` | match E3 | Same kind, call and line. |

## Judgement calls

`COVERAGE.md` has the two readings that the marks use. It was written before the A3 runs.

- **K1, rust-decimal line 7.** E5 is `same_as` with `d.to_f32()` and `Some(s.parse::<f32>().unwrap())`. A `same_as` claim can name only two
  functions, so `to_f32` and `parse` is the nearest claim that is possible. The other reading is extra: the law "`to_f32` and `parse` give the
  same result on every input" is not E5, because the two functions do not have the same input. `COVERAGE.md` says that this law does not build as `same_as`.
- **K2, geo line 18.** The entry has `vec![0, 1, 2]`. The issue text and the claim have `[0, 1, 2]`. In A2 the same law had no receiver
  and was not a match. A3 has the receiver.

| reading | precision, filter of arm A | precision, A2 | recall, filter of arm A | recall, A2 |
|---|---|---|---|---|
| marks of this file | 4 of 11 | 6 of 13 | 4 of 12 | 6 of 12 |
| K1 as extra | 3 of 11 | 5 of 13 | 3 of 12 | 5 of 12 |

## Comparison with arm A

Compare each filter only with the same filter. All columns use the same 6 issues.

| | arm A | A3, filter of arm A | A2 | A3, filter A2 |
|---|---|---|---|---|
| precision | 2 of 8 | 4 of 11 | 4 of 11 | 6 of 13 |
| recall | 2 of 12 | 4 of 12 | 4 of 12 | 6 of 12 |

What the added matches come from:
- **ron, filter of arm A.** The model gave only the correct law. In arm A it also gave `fails` on the same call, and the filter removed both.
  Report ron separately: its A3 request also has no `never_panics` and no `round_trip`, because the function list is empty.
- **rust-decimal, both filters.** `parse` is a new item of the A3 function list (K1).
- **geo, filter A2.** The call in the A3 list has its receiver (K2).
- **image.** The request and the claims are equal to arm A. It is a control for repeatability, not a result.

With 8 issues, a difference is a reason for a test, not a result. These runs have 6 issues, n = 1 each.

## Useful rate (2026-12-24)

A useful law fails on the parent and passes on the fix. Source: `useful/USEFUL.md`, one file for each law in `useful/`. Script: `s4-ab-rate.lang rate a3`.
Each rustc had a limit of 4096 MiB, with `-j 1` (`evidence/s2/ab-rate/wrapper-real-rustc.txt`). All 6 positive controls gave fail, then pass.
No law had a time limit or a stopped build.

| issue | useful A / A2 | true, does not detect A / A2 | not evaluable A / A2 | laws A / A2 |
|---|---|---|---|---|
| ron#599 | 1 / 1 | 0 / 0 | 0 / 0 | 1 / 1 |
| rust-decimal#829 | 1 / 1 (K1) | 0 / 0 | 1 / 1 | 2 / 2 |
| quick-xml#1074 | 0 / 0 | 0 / 0 | 4 / 4 | 4 / 4 |
| geo#1605 | 0 / 1 | 0 / 0 | 0 / 0 | 0 / 1 |
| image#2693 | 0 / 1 | 1 / 1 | 0 / 0 | 1 / 2 |
| wkt#169 | 2 / 2 | 0 / 0 | 1 / 1 | 3 / 3 |
| total | 4 / 6 | 1 / 1 | 6 / 6 | 11 / 13 |

| useful, 6 issues | filter of arm A | filter A2 |
|---|---|---|
| arm A, A2 | 0 of 8 | 2 of 11 |
| arm C | 0 of 11 | 3 of 14 |
| A3 | 4 of 11 | 6 of 13 |
| A3, K1 as extra | 3 of 11 | 5 of 13 |

- Each useful law is also a match, and each match is useful. This is one observation on 6 laws, not a rule.
- **K1, rust-decimal line 7.** The model gave only the names `to_f32` and `parse`. The 4 inputs and the closure `d.to_string().parse::<f32>().ok()`
  come from the harness header, which was made from E5. So a part of this result is not from the model. The second reading does not count it.
- Not evaluable, 6 laws. 3 of quick-xml (lines 1, 18, 30): the header has no check for them, so there was no build. 3 do not compile on both revisions:
  quick-xml line 3 (`trimmed` gives a `Cow`, and `fails` needs a type that can fail), rust-decimal line 1 (a test name, not a function), wkt line 8 (`w` is not defined).

With 6 issues, n = 1 each, a difference is a reason for a test, not a result.

## Cause of each expected law that is not found

| law | cause |
|---|---|
| rust-decimal E1 | Model. An equal value is in the list, and the model did not select it. |
| rust-decimal E2, E3, E4 | List. The cap of 40 removes the only equal values. |
| quick-xml E1 | Model. `trimmed` is in the function list. The model selected `Text::from`, and `fails` for the call. |
| wkt E1 | Model. The call is in the list. The model gave the current, incorrect output of line 8 as a law. |
| geo E1, image E1 (filter of arm A only) | Filter. It removes `returns` and `fails` on one call. A2 keeps `returns`. |

With A2, 6 laws are not found: 3 from the list and 3 from the model. With the filter of arm A, 8: 3 from the list, 3 from the model, 2 from the filter.

## Limits

- Development numbers. The A3 rules were made with these 6 issues known.
- All A3 runs started below a load of 4.00, as in arm A. No test issue was used.

# Marks of arm D (S2, 6 development issues, 2026-12-25)

Rules: `expected/s2-README.md`. Judgement calls K1 and K2: as in `evidence/s2/arm-a3/MARKS.md`.
Score: `score/SCORE.md`. Raw answers: `out/s4-d`.

## How the marks were made

Two agents marked the 8 claims. The first agent made a draft from the score and the expected laws, and did not read the issue texts. The second agent marked from the issue texts, the expected laws and the rules, and was told not to open the draft. The two sets agree on all 8 marks and on the one line error.

## Counts

Both filters (arm A and A2) keep the same 8 claims, so each count is the same for both.

| emitted | match | extra | wrong | duplicate | allowed | line error |
|---|---|---|---|---|---|---|
| 8 | 5 | 2 | 1 | 0 | 0 | 1 |

| reading | precision | recall |
|---|---|---|
| K1 as match | 5 of 8 | 5 of 12 |
| K1 as extra (strict) | 4 of 8 | 4 of 12 |

K2 has no claim in D.

## Each law

| issue | line | law | mark | reason |
|---|---|---|---|---|
| ron-599 | 37 | fails `ron::from_str::<u32>("0xAu32")` | wrong | Line 37 is the current incorrect output. The `wrong` list of the entry has "fails on this call", and E1 is `Ok(0xAu32)`. |
| geo-1605 | 21 | same_as `simplify_vw` `simplify_vw_idx` | extra | E1 is `returns`. The line says that one function gives the indices of the points that the other keeps, not the same result. |
| image-2693 | 18 | returns `ImageFormat::from_mime_type("IMAGE/PNG")` = `Some(ImageFormat::Png)` | match E1 | Same kind, call, value and line. |
| rust-decimal-829 | 22 | same_as `to_f32` `parse` | match E5 (K1) | Same kind and the two functions of E5. The line is correct. |
| quick-xml-1074 | 28 | never_panics `Text::from` | extra | E1 is never_panics `trimmed`. A3 has the same law, also as extra. |
| wkt-169 | 8 | fails `from_str("POINT(1 2),POINT(3 4)")` | match E1, line error | Same kind and call. The call is on line 7. |
| wkt-169 | 9 | fails `from_str("POINT(1 2))")` | match E2 | Same kind, call and line. |
| wkt-169 | 10 | fails `from_str("POINT(1 2) foo")` | match E3 | Same kind, call and line. |

## Judgement calls

- **K1:** one of the 5 matches (rust-decimal) depends on it. The rules have no matching rule for `same_as`; K1 comes only from A3.
- **geo line 21, extra or wrong:** `extra` was used, because the law is not in the `wrong` list and does not contradict E1 alone. It cannot be true together with E1 and the `allowed` law, so `wrong` is also defensible. Precision and recall do not change.

## Useful rate, measured

From `s4-ab-rate.lang one d NAME` for each issue, then `rate d`. Useful = the check fails before the fix and passes after it.

| issue | laws | useful | wrong | not evaluable |
|---|---|---|---|---|
| ron-599 | 1 | 0 | 1 | 0 |
| geo-1605 | 1 | 0 | 0 | 1 |
| image-2693 | 1 | 1 | 0 | 0 |
| rust-decimal-829 | 1 | 1 | 0 | 0 |
| quick-xml-1074 | 1 | 0 | 0 | 1 |
| wkt-169 | 3 | 3 | 0 | 0 |
| total | 8 | 5 | 1 | 2 |

Useful rate: 5 of 8, the same for both filters. The 5 useful laws are the 5 matches. The positive control of each issue is useful. The ron law passes before the fix and fails after it, which confirms the mark `wrong`.

The two unevaluable claims failed at different steps.

- On geo line 21, the [generated check](useful/dry/georust-geo-1605.abd_0.rs.txt) compares a line string with a vector of indices. [Both builds](useful/georust-geo-1605.abd_0.txt) reported Rust error E0308 for the mismatched types.
- On quick-xml line 28, [the adapter had no check](useful/tafia-quick-xml-1074.abd_0.txt) for `never_panics Text::from`. The [positive control](useful/tafia-quick-xml-1074.kabd_e1_f0.txt) exercises `trimmed`.

## Causes of the 7 laws that were not found

| law | cause | in the lists of `schema.json` |
|---|---|---|
| ron E1 | model | The call and `Ok(10)`, which is equal to `Ok(0xAu32)`. |
| geo E1 | model | The call `line_string.simplify_vw_idx(0.0)` and `[0, 1, 2]` (K2). |
| rust-decimal E1 | model | The call, and `Some("16777217.000000001".parse::<f32>().unwrap())`. |
| quick-xml E1 | model | The function `trimmed`. |
| rust-decimal E2, E3, E4 | list | The calls are there. No equal `Option<f32>` value is there. |

4 from the model, 3 from the list, 0 from the filter. The value list of rust-decimal has 40 entries. The A3 table of causes gives the cap of 40 as the reason; this was not tested again for D.

## Limits

- One run for each issue, 6 issues.
- The two agents are the same type of model, so their agreement is not a human check.
- The prompt of ron permits only `returns` and `fails`, but its first solved example has the answer `same_as`.

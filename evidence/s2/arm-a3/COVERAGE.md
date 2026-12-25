# Coverage of the candidate lists: old extractor and A3 (2026-12-24)

This is a development number, not a test result.
- The rules of A3 were designed with these 6 issues known.
- The builder of the join read the issue texts of ron, rust-decimal and image, and the 12 expected laws, before it repaired `Some(..)`, `Ok(..)`, `Err(..)` in the calls (`withoutReserved` in `s4-a3.lang`). A law on a made-up text found that defect.
- No model run was made for this file. With 6 issues, a difference is a reason for a test, not a result.

## The 12 expected laws
- **Exact**: each item of the law is in the list that the schema gives for that kind, with the same text.
- **Rule**: the same, with rules 1 and 2 of `expected/s2-README.md` (an equal value, a shown `unwrap`). The kind must be the same. By reading.
- **Compiles**: "built" = arm C built a law with these expressions (`arm-c/CAUSES.md`). No law was built from the A3 lists.

| law | exact old / A3 | rule old / A3 | compiles old / A3 |
|---|---|---|---|
| ron E1 | no / no | yes / yes, `Ok(10)` for `Ok(0xAu32)` | built / built |
| rust-decimal E1 | no / no | no / yes, `Some("16777217.000000001".parse::<f32>().unwrap())` for `Some(16777218.0)` | no / by reading only |
| rust-decimal E2 | no / no | no / no | no / no |
| rust-decimal E3 | no / no | no / no | no / no |
| rust-decimal E4 | no / no | no / no | no / no |
| rust-decimal E5 (`same_as`) | no / yes | no / yes | built as `returns`, not as `same_as` / the same |
| quick-xml E1 | yes / yes | yes / yes | built / built |
| geo E1 | no / no | yes / yes, `[0, 1, 2]` for `vec![0, 1, 2]` | built / built |
| image E1 | yes / yes | yes / yes | built / built |
| wkt E1 | no / yes | yes / yes | no (E0277) / built |
| wkt E2 | no / yes | yes / yes | no (E0277) / built |
| wkt E3 | no / yes | yes / yes | no (E0277) / built |
| **total of 12** | **2 / 6** | **7 / 9** | **5 built / 8 built and 1 assessed by reading** |

The build counts include rust-decimal E5 under `returns`. The extra A3 assessment is rust-decimal E1. Only the rule column determines the nine laws used to choose k for arm B.

The old total for "rule" agrees with `arm-c/CAUSES.md`: 5 laws with a candidate gap (rust-decimal E1 to E5).

### Correction of rust-decimal E5
The first table (`HANDOFF-S4-A3-COVERAGE.md`) said yes for the old lists. That was wrong. E5 names two functions, and `parse` is not in the old function list. It is a new item of A3 (`lists/paupino-rust-decimal-829/blocks/compare.json`). `places.json` has an empty list of missing items for E5, so that check possibly did not look at the function names. A new check of all 12 laws (`s4-places.lang`, where a law with no item is an error) agrees with the "exact" column in each row: `places-old.txt` 2 yes, 10 missing; `places-a3.txt` 6 yes, 6 missing; no error. For E5 it gives `functions: parse` as missing in the old lists.

## Not reachable in A3: rust-decimal E2, E3, E4
Their calls are in the list, for example `Decimal::from_str("-16777217.000000001").unwrap().to_f32()`.
The issue text does not show `Some(-16777218.0)`, `Some(33554436.0)` or `Some(1.0000001)`.
An equal value exists for each, for example `Some("-16777217.000000001".parse::<f32>().unwrap())`, but the cap of 40 removes these three.
A change of the cap or of the order now is a rule change after the issue was seen. It was not made. It is a USER decision.

## Sizes (old / A3)
| issue | fails | calls | values | functions |
|---|---|---|---|---|
| ron | 4 / 3 | 4 / 3 | 9 / 8 | 1 / 0 |
| rust-decimal | 7 / 16 | 7 / 21 | 29 / 40 | 9 / 13 |
| quick-xml | 7 / 6 | 7 / 6 | 13 / 12 | 8 / 12 |
| geo | 7 / 7 | 7 / 7 | 15 / 15 | 7 / 7 |
| image | 2 / 2 | 2 / 2 | 5 / 5 | 1 / 1 |
| wkt | 4 / 5 | 4 / 8 | 5 / 6 | 2 / 4 |

The only cut is in the values of rust-decimal: 43 to 40, the three values above.
The code of ron is in an HTML `<pre><code>`, not in a fence. A3 reads it as prose, so the rules for code blocks do not apply.

## Old items that A3 does not have
No lost item is an exact item of an expected law.
- ron: `target(s)`, and the function `target`.
- quick-xml: `trimmed()` as a call and as a value. The function name stays.
- geo: `simplify_vw(0.0)`, `simplify_vw_idx(0.0)`.
- rust-decimal: `Decimal::from_str(s).unwrap()`, in `fails` only.
- wkt: the three `from_str(..).unwrap()` calls, in `fails` only. A3 has them without `.unwrap()`, which is the form that compiles.

## How the lists were made
`s4-a3-blocks.lang all`: one child process for `formsOf` of each code block, then the other steps with the saved forms.
The direct way stops with RUN_OOM for rust-decimal, because the two parts together are too large for one process.
For the other 5 issues, the lists of the two ways are equal byte for byte (10 of 10 files). rust-decimal has no direct file to compare.

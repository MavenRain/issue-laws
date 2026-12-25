# Arm D against arm A3 (S2, 2026-12-25)

Arm D = A3 with 3 solved examples in each prompt, selected by similarity of text. Similarity selects examples only. D is compared with A3 only. The 6 commands are equal to the commands of A3 except for the paths of the prompt and the schema.

## Result

D is not better than A3 on both filters. It gives fewer laws, and a larger part of them is correct. The number of laws found is one more with the filter of arm A, and one less with the filter A2. n = 1 and 6 issues: this difference is a reason for a test, not a result.

| measure | reading | filter | A3 | D |
|---|---|---|---|---|
| precision | K1 as match | arm A | 4 of 11 | 5 of 8 |
| precision | K1 as match | A2 | 6 of 13 | 5 of 8 |
| precision | K1 as extra | arm A | 3 of 11 | 4 of 8 |
| precision | K1 as extra | A2 | 5 of 13 | 4 of 8 |
| recall | K1 as match | arm A | 4 of 12 | 5 of 12 |
| recall | K1 as match | A2 | 6 of 12 | 5 of 12 |
| recall | K1 as extra | arm A | 3 of 12 | 4 of 12 |
| recall | K1 as extra | A2 | 5 of 12 | 4 of 12 |
| useful rate, measured | all laws | arm A | 4 of 11 | 5 of 8 |
| useful rate, measured | all laws | A2 | 6 of 13 | 5 of 8 |

The A3 values are from `evidence/s2/arm-a3/MARKS.md`.

## Laws gained and lost

| law | filter of arm A | filter A2 |
|---|---|---|
| wkt E1 | gained | gained |
| image E1 | gained | same (A3 had it) |
| ron E1 | lost | lost |
| geo E1 | same (A3 did not have it) | lost |

- On ron, D gave a wrong law on the same call: it says that the current incorrect error is the correct behaviour.
- Before the runs, the plan named 3 laws that examples could help with: rust-decimal E1, quick-xml E1 and wkt E1. D found 1 of the 3 (wkt E1).

## Limits

- One run for each issue, 6 issues, 12 expected laws. One law is 8 points of recall.
- The examples overlap: `bitset-mark-past-end` is in 5 of the 6 prompts, and only 7 of the 12 examples are used. The runs cannot show if similarity helps, or if any solved examples give the same effect. The control with fixed examples was not run.
- The cap of 40 for a list is the reason for rust-decimal E2, E3 and E4. No arm with these lists can find them.
- Load: each run of D started below 10.00 (8.23 to 9.94), but programs of other sessions were active during the runs. A3 ran below 4.00. No run reached its time limit (46 to 71 s, limit 900 s).
- Marks: see the limits in `MARKS.md`.

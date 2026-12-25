# Arm B: how k is chosen (2026-12-24)

Written before an embedding of an issue was made. Do not change it after `embed` has run.
The ranking rule is in `HANDOFF-S4-B-RANK.md`. This file is only for the choice of k.

## What must stay in the lists
The 9 laws that the A3 lists can give (`evidence/s2/arm-a3/COVERAGE.md`, column "rule").

- 6 laws by exact text: rust-decimal E5, quick-xml E1, image E1, wkt E1, E2, E3. The check is `s4-places.lang places kK`: these 6 rows must say "yes".
- 3 laws by the marking rule, with these items:

| law | list | item |
|---|---|---|
| ron E1 | values | `Ok(10)` |
| rust-decimal E1 | values | `Some("16777217.000000001".parse::<f32>().unwrap())` |
| geo E1 | values | `[0, 1, 2]` |

For these 3 laws the call must also stay: no `calls:` item in the row of `places kK`. The value is looked for by exact text in `rank/ID/kK.json`.

## The choice
- Values of k: 1, 2, 3, 4, 6, 8, 12, 16, 24.
- k is the smallest of these values that keeps all items of the 9 laws, with one k for all issues and lists.
- If no value keeps all 9, there is no k. Then tell the USER, and do not start the runs of arm B.
- If the lists for the chosen k are equal to the A3 lists in all issues, arm B is equal to A3. Then tell the USER, and do not start the runs.
- An issue with lists equal to the A3 lists is a repeat of its A3 run. Report it separately.

## Limits
- k is chosen with the expected laws of these 6 issues. Thus "keeps all 9" is a result of the choice, not evidence for the ranking.
- The ranking cannot help rust-decimal E2, E3 and E4: their values are not in the A3 lists.
- With 6 issues, a difference is a reason for a test, not a result.

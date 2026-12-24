# Arm B, marks (2026-12-24)

Arm B = A3 + the ranking of the candidates with an embedding model, k = 3 (`K-RULE.md`).
**5 of 6 issues ran. georust-wkt-169 has NO run in arm B.** The load guard (below 8.00) stopped it four times, before the model started:
04:46 to 05:05, 05:06 to 05:25, 05:27 to 05:46, 06:05 to 06:24. The load was between 8.34 and 151. Other programs made this load.
Try 5, 06:45 to 07:04, had the limit 10.00 (USER, 2026-12-24, for this issue only). It started no model too: the load was between 21 and 330. The run is not used.
wkt has 3 of the 12 expected laws, so all numbers here use the other 5 issues and 9 expected laws. Do not compare them with a number on 6 issues.

## Result

For each of the 5 issues, `model.json`, `a/report.txt` and `a2/report.txt` are equal byte for byte to those of A3
(`cmp`, in the `controls` step of `s4-ab-all.lang`). Thus each law has the mark that it has in `evidence/s2/arm-a3/MARKS.md`.

| 5 issues, without wkt | A3, filter of arm A | B, filter of arm A | A3, filter A2 | B, filter A2 |
|---|---|---|---|---|
| emitted laws | 8 | 8 | 10 | 10 |
| match | 2 | 2 | 4 | 4 |
| extra | 6 | 6 | 6 | 6 |
| wrong | 0 | 0 | 0 | 0 |
| precision | 2 of 8 | 2 of 8 | 4 of 10 | 4 of 10 |
| recall | 2 of 9 | 2 of 9 | 4 of 9 | 4 of 9 |
| precision, K1 as extra | 1 of 8 | 1 of 8 | 3 of 10 | 3 of 10 |
| recall, K1 as extra | 1 of 9 | 1 of 9 | 3 of 9 | 3 of 9 |
| useful | 2 of 8 | 2 of 8 | 4 of 10 | 4 of 10 |
| useful, K1 as extra | 1 of 8 | 1 of 8 | 3 of 10 | 3 of 10 |

K1 is the judgement call for rust-decimal line 7, see the marks of A3.
The two useful rows for B are not a second measurement: the laws are the same text, so `s4-ab-rate.lang rate b` copied the results of A3 and built nothing.

## How to read this

- With k = 3, the ranking changed no answer on these 5 issues. It did not help, and it did not lose a law.
- The lists became only a little shorter (rust-decimal: 40 to 27 values, 21 to 21 calls, 13 to 12 functions; image: 5 to 4 values). Equal answers
  thus say little about a stronger ranking.
- A smaller k was not possible on the development issues: k = 1 loses 5 items of expected laws, k = 2 loses rust-decimal E5.
- The equal reports are not a second, independent measurement. The prompt text is the same, and only the lists in the schema are different.
- wkt is the open question. Its lists also became shorter: 5 to 4 (fails), 8 to 6 (calls), 6 to 4 (values), 4 to 4 (functions).

With 8 issues, a difference is a reason for a test, not a result. These runs have 5 issues, n = 1 each.
Load limits: arm A and A3 below 4.00, arms B and C below 8.00. No test issue was used. k is a development number.

## To add wkt later

1. Start `s4-b-run.lang runs` when the load is below 10.00 (state this limit for wkt in the marks). It refuses the 5 used directories and runs only wkt.
2. `s4-ab-decide.lang decide b georust-wkt-169`, then `score` and `controls`.
3. Mark the laws, and replace the table above with one on 6 issues.

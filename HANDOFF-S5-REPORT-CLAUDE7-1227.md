# issue-laws S5: "useful" runs, then the report is complete (claude7, 2026-12-27)

This file replaces HANDOFF-S5-LABELS-CLAUDE7-1227.md and HANDOFF-S5-MATCH-CLAUDE7-1227.md. The "Do not" list of HANDOFF-S5-SCORE-CLAUDE7-1227.md stays in force.
W = /Users/oobi/Documents/issue-laws-work

The USER wants to finish issue-laws completely. The request was o[...]: stage all changes by name, do not commit and do not push.

## Done

- STEP 0, the blind labels, the matching, recall, abstention and errors by kind. All numbers are in evidence/s2/test/REPORT.md. Tables: evidence/s2/test/labels/ and evidence/s2/test/match/.
- `s5-useful.lang dry` and `control`: exit 0. No crate was missing. The control part of the report is written.
- The sample for the USER: evidence/s2/test/USER-SAMPLE.md. The labels of the agents are not in it. The USER did not answer yet.

## In work

- `s5-useful.lang laws`, started 2026-12-27 in the background after `control`. Its tables go in evidence/s2/test/useful/ (TABLE-*.tsv without "control" in the name). If it stopped: finished issues stay, go on with `s5-useful.lang laws NAME`.

## Next

1. When `laws` has exit 0: `s5-useful.lang sum`. It gives the rate for both filters.
2. In REPORT.md, replace USEFUL-A2, USEFUL-A (the table at the top) and USEFUL-TEXT (the section "Useful") by the numbers of `sum`, with intervals from `s5-interval.lang main K/N ...`. Say which laws are useful, and how many are not evaluable. The laws of statrs-463, minijinja-992 and roaring-390 are not in this measure.
3. README.md: add a section with the result of the test and a link to REPORT.md. Then stage by name: REPORT.md, README.md, evidence/s2/test/useful, this file. Look at the size of evidence/s2/test/useful first.
4. The USER checks the sample. Add the result to REPORT.md: how many of the 10 labels are the same, and each difference. Do not change labels/FINAL.tsv.
5. The USER commits. Then the plan is closed. No ctxcat review was made of s5-label.lang, s5-merge.lang, s5-match.lang and s5-interval.lang.

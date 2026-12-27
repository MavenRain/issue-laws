# issue-laws S5: the runs and the laws are done, the labels are next (claude7, 2026-12-27)

This file replaces the state and the "Next" list of HANDOFF-S5-RUNS-LIVE-CLAUDE7-1227.md. The parts "What is not proved" and "DECISION OF THE USER" of HANDOFF-S5-RUNS-READY-CLAUDE7-1227.md, the part "For the report and for the step after the runs" of HANDOFF-S5-USEFUL-CLAUDE7-1226.md, and the "Known limits" of HANDOFF-S5-FIX-SOURCES-CLAUDE7-1227.md stay in force.
W = /Users/oobi/Documents/issue-laws-work

The USER wants to finish issue-laws completely. Do the points of "Next" to the end, and stop only for a decision or a check that the USER must make.

## State

- `runs`: 24 of 24 finished with exit 0, no time-out, 18 to 214 s for each issue. So the closed decision on time-outs has no case.
- `laws`: exit 0, all 24 issues have a result. All sets with a law were accepted by repair-lang.
- The counts and times are in evidence/s2/test/COUNTS.md. The hashes of the outputs are in evidence/s2/test/RESULTS.sha256.
- The runs used the first version of s5-run-wait.lang. The reviewed version (19a324e) was not used. The script only starts `runs` again.
- The session that wrote this file saw no model output, no law, no expected law and no fix.
- Commit 19a324e (pushed) has the load limit, the runner list and s5-run-wait.lang. STAGED after it, not committed: COUNTS.md, RESULTS.sha256 and this file.

## Do not

- Do not start `runs` again, and do not change a file named in FROZEN.sha256, RUNNER.sha256 or HEADERS.sha256.
- Do not change a rule or a test of "useful".
- Do not give COUNTS.md, the name of the filter, the expected laws, the fix or a "useful" result to the agent that labels.

## Next

1. STEP 0: `s5-run.lang check` exit 0, and `shasum -a 256 -c` on RESULTS.sha256 without a fault.
2. Precision labels, blind (step 5 of S2-PROMPT.md): take the laws of `a2.claims` and `a.claims` of all 24 issues, remove duplicates, shuffle, hide the filter, and label each law implied, not implied or unclear, with the quoted line of the issue. Use the format of evidence/s2/arm-a3/MARKS.md. Two independent labels for each law are better than one: report each difference. Save the labels and their hash before point 3.
3. Recall against expected/s2-expected.json, then abstention (the 4 test issues with no law, and wrong empty results on the others) and errors by kind.
4. "Useful" on 19 issues, after the labels are saved: the entries of s5-useful.lang in this order: `dry`, `control`, `laws`, `sum`. Look at the control table before `laws`. It builds third-party code: one crate at a time.
5. The USER checks a sample of the labels. This is the only independent label. Prepare the sample as a short list with the quoted lines.
6. The report, with counts and intervals and not only percentages. It must name:
   - A2 is the result, the filter of arm A is the second number
   - the load limit changed from 10.00 to 60.00 before the first run, and the run times are not comparable with A3 and B
   - the limits in FREEZE.md: the 40 lines of the schema (palette-482, uuid-881, image-2918; image-2918 gave no law), minijinja-992 without "useful"
   - the entries without `same_as`, http-785 and croner-72 (point 6 of "Next" in S5-RUNS-CLAUDE7-1226-HANDOFF.md)
   - the part "Limits to state in the report" of S2-PROMPT.md
7. Update README.md with the test result, then close the plan.

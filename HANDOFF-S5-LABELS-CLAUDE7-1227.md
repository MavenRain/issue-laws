# issue-laws S5: the blind labels run, then recall and "useful" (claude7, 2026-12-27)

This file continues HANDOFF-S5-SCORE-CLAUDE7-1227.md. Its "Do not" list, its "Next" list (points 3 to 7) and the texts that it keeps in force stay in force.
W = /Users/oobi/Documents/issue-laws-work. S = /private/tmp/claude-501/s/016133616400/scratchpad (can be gone after a restart).

The USER wants to finish issue-laws completely. Do the points of "Next" to the end, and stop only for a decision or a check that the USER must make. The request was o[...]: stage all changes by name, do not commit and do not push.

## State

- STEP 0 done: `s5-run.lang check` exit 0 (82 + 89 files). RESULTS.sha256 was not checked in this session: do it (point 1).
- evidence/s2/test/LABEL-RULES.md: the rules for the labels and the numbers, fixed before a label. Do not change it after the first label.
- `s5-label.lang sheets PACKET` is done: 34 laws, no duplicate, all 34 kept by A2, 28 by the filter of arm A. Key: evidence/s2/test/labels/KEY.tsv. Packet: S/packet (sheet-1.txt, sheet-2.txt, issues/).
- The label workflow: flows/s5-label/label-flow.lang (Errand, library errand-workflow) and label.txt. Run wf_c31e0d07-953 was started with the two sheets. Its run file: /Users/oobi/.claude/projects/-Users-oobi-Documents-claude7/fb0729aa-64f6-4de7-8006-14b06ff01a02/workflows/wf_c31e0d07-953.json
- `s5-merge.lang` (collect, final): saves the labels, finds the differences, gives the final label and the hashes. Read its check result before you use it.
- The main session read the two laws of jiff-526 and no other law, no expected law and no fix. It gave no label.

## Next

1. `shasum -a 256 -c` on RESULTS.sha256 from an Errand script: no fault.
2. When the run is finished: `s5-merge.lang collect RUNFILE S/packet`. If there are differences, make S/label-flow.js again if necessary (`flows/s5-label/label-flow.lang main OUT.js`) and start it with one sheet: name "three", sheet S/packet/sheet-3.txt, issues S/packet/issues, count = the number of differences. Do not tell the agent why these laws are on the sheet. Then `s5-merge.lang final RUNFILE3`, or `final` without an argument if there was no difference.
3. Stage labels/ before you open expected/s2-expected.json.
4. Points 3 to 7 of HANDOFF-S5-SCORE-CLAUDE7-1227.md: recall by the matching rule (two agents, wf-verifier, each difference reported), abstention, errors by kind (a line error = the line in KEY.tsv is not the line of the label), then `s5-useful.lang` dry, control, laws, sum in the background, then the sample for the USER, the report, README.md.

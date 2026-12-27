# issue-laws S5: the labels are saved, matching and "useful" run (claude7, 2026-12-27)

This file replaces HANDOFF-S5-LABELS-CLAUDE7-1227.md. The "Do not" list and points 3 to 7 of "Next" in HANDOFF-S5-SCORE-CLAUDE7-1227.md stay in force, with the texts that it names.
W = /Users/oobi/Documents/issue-laws-work. S = /private/tmp/claude-501/s/016133616400/scratchpad (can be gone after a restart).
RUNS = /Users/oobi/.claude/projects/-Users-oobi-Documents-claude7/fb0729aa-64f6-4de7-8006-14b06ff01a02/workflows

The USER wants to finish issue-laws completely. The request was o[...]: stage all changes by name (S/stage.lang does it), do not commit and do not push.

## Done

- STEP 0: `s5-run.lang check` exit 0, RESULTS.sha256 336 files without a fault.
- Blind labels: evidence/s2/test/labels/ (AGENT-1.tsv, AGENT-2.tsv, FINAL.tsv, KEY.tsv, LABELS.sha256), by LABEL-RULES.md, saved, hashed and staged BEFORE expected/s2-expected.json was opened. Run wf_c31e0d07-953.
- PRECISION, final labels: filter A2 15 of 34, filter of arm A 12 of 28. No unclear law. The two agents gave the same label for all 34 laws, so there was no third agent.

## The report must say this about the labels

- Deviation from LABEL-RULES.md: the memory index of the USER is loaded into each agent. It had one line with "34 laws A2, 28 arm A". So both labelers could see the two totals, but not which filter kept a law. The transcripts show no file outside the packet and no command or search.
- The five uuid-881 laws are `fails` on `Uuid::parse_str(..).unwrap_err()`. By the letter that call returns the error value and not Err. The prompt of the labelers said that an `unwrap` that the issue makes clear does not matter (from rule 1 of s2-README.md), so their agreement on these five is not independent. With the literal reading: A2 10 of 34, filter of arm A 7 of 28. The labels are not changed.
- L20 (deku-603) compares a call with its own `unwrap()`: implied, but it says almost nothing. By the letter its two sides do not have the same type.
- These laws must be in the sample for the USER.

## Runs in work

- `s5-useful.lang dry`: job-d89568e0-45, started 2026-12-27 in the background.
- The matching by the rule of s2-README.md: flows/s5-match/, two agents, S/match-flow.js, packet S/packet-match. The newest wf_*.json in RUNS after wf_c31e0d07-953 is its run file.

## Next

1. `s5-match.lang collect RUNFILE S/packet-match`. With differences: one more run of S/match-flow.js with one set (name "three", laws S/packet-match/laws-3.tsv, count = the number of differences), then `s5-match.lang final RUNFILE3`. Without: `final` without an argument. It prints the marks and the recall table (also in evidence/s2/test/match/).
2. Abstention from RECALL.tsv: the 4 issues that expect no law by selection, and the issues with an expectation and no law.
3. `s5-useful.lang control`, look at the table, then `laws`, then `sum`: in the background, one after the other.
4. The sample for the USER, the report (evidence/s2/test/REPORT.md), README.md, the memory topic, staging.

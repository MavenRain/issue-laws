# issue-laws S2: after arm D (written 2026-12-25)

W = /Users/oobi/Documents/issue-laws-work (its own git repository). Arm D is complete: 6 runs, score, marks, causes, useful rate and comparison. Do not run it again.

## Read first
1. `evidence/s2/arm-d/COMPARE.md` and `evidence/s2/arm-d/MARKS.md`.
2. `S2-PROMPT.md`: "S2 progress", then steps 4 and 5 (the freeze and the test issues).

Result of arm D: precision and useful rate 5 of 8 (A3: 4 of 11 with the filter of arm A, 6 of 13 with A2). Recall 5 of 12 (A3: 4 of 12 and 6 of 12). D is not better than A3 on both filters. n = 1, 6 issues.

## STEP 0: decisions of the USER
Look first if the USER has already answered in the message that gave you this prompt. If not, ask these 3 questions together. Do not start a model run before the answers.
1. Control of arm D (6 more runs with the same fixed examples for each issue): run it or not? The rule of 2026-12-24 was "only if D is better than A3". The result is mixed. Recommendation: do not run it.
2. Which arm and which filter are frozen for the test issues? Recommendation: A3 with the filter A2, because it found the most laws (6 of 12) and has no examples to select.
3. Go for the 20 test issues, and the load limit for them. Arm D used "below 10.00", with builds of other sessions permitted.

## Work, after the answers
1. The freeze, as step 4 of `S2-PROMPT.md` says.
2. Before the first test run: look for backslashes in the 20 test texts and decide on `--no-escape`. Do this with a count only. Do not print the texts.
3. The test runs, as step 5 of `S2-PROMPT.md` says. If the load stops a run, start it again. An issue whose run directory exists is skipped.
4. Still open, separate from this: wkt of arm B (`S4-B-RESUME5-PROMPT.md`). Not at the same time as another model program.

## Rules that stay in force
- No training. Frozen models only. One model at a time, in the sandbox, `--device none`. This session starts no build and no check during a run. A run directory is used one time only.
- Do not Read, print or edit `expected/s2-expected.json`. Use the jq filter `expected` of `s4-c-causes.lang` for the 6 development issues.
- Do not change the outputs or evidence of earlier arms, or a file named in a `FROZEN.txt`.
- Never use similarity to decide that an issue implies a law.
- Third-party code: sandbox only, offline, cargocho `-j 2`, one crate at a time, 4 GB limit.
- If the disk hook stops a command, stop and tell the USER. Do not stop programs of other sessions.
- No commit, no push. Stage only named files, in the repository of W.
- Each agent prompt: "(7 findings max, 56 agents max)". An agent stops at about 110000 tokens of context, so give each agent a small part.

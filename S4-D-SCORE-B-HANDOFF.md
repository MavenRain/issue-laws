# Hand-off: check of arm D before the score (2026-12-24, builder B)

STATE: DONE AND TESTED (main session, 2026-12-24). `Found` is now `RunFacts` in the three files, and that was the only fault. The three files check, `red` shows 4 refusals, `test` gives 12 pass and 0 fail, and the good site gives the 20 claims of A3. No independent review. After the 6 runs: `L run W/s4-ab-d.lang check`.
The text and the table below are the state BEFORE that repair.

W = /Users/oobi/Documents/issue-laws-work, L = /Users/oobi/Documents/errand-lang/build/langc
S = /private/tmp/claude-501/s/471320877356/scratchpad/check-d

## Files (all three are written in full, none is checked)
- `W/s4-ab-d-rules.lang`: rules, line texts, 4 laws (lawCommand, lawAnswer, lawIssue, lawSite).
- `W/s4-ab-d.lang`: entry `check [SITE]`.
- `W/s4-ab-d-test.lang`: entries `red` (4 stubs, each copy must be refused) and `test` (12 cases, one new site for each in `S/test-STAMP`).
- `S/gate.lang`: entry `main`: L check of the three files, then `red`, then `test`. It stops at the first exit code that is not 0.
- `S/probe.lang`, `S/probe2.lang`, `S/w.txt`: probes only.

## Results
| step | result |
|---|---|
| L check `s4-ab-d-rules.lang` | exit 1, REFUSE_NAME `Found`; counts.domain.laws = 0 |
| L check `s4-ab-d.lang` | NOT RUN |
| L check `s4-ab-d-test.lang` | NOT RUN |
| `red` | NOT RUN |
| `test`, all 12 cases | NOT RUN |

Command: `L run S/gate.lang main`

## Next step
1. Rename the type `Found` (whole word, for example to `ReadFile`) in `s4-ab-d-rules.lang`, in `s4-ab-d.lang` (import, `noFounds`, `foundOne`, `FoundStep`), and in the text of the stub `issueVerdict` in `s4-ab-d-test.lang`.
   `founds`, `foundOne`, `noFounds`, `withFounds` and `FoundStep` are other names. It is not known if more names are refused.
2. Run the gate. More errors are possible: the checker stopped at the first one.
3. The laws and the bodies were written at the same time, thus no RED was seen before the bodies. `red` is the replacement: it must show 4 refusals.

## Facts that were read
- run.txt (`heard` in `s4-e-run.lang`): `exit N`, `killed by signal N`, `cannot start`, `timed out`, `over the output cap`, each with a newline.
- The A3 run directories have no model hash. `model.txt` is the text of the answer. The model is the blob path in command.txt, thus the command rule compares it.
- `shasum -a 256 --quiet -c`: A3 FROZEN.txt exit 0, D FROZEN.txt exit 0 with one warning. The 6 request lists were not checked.

## Decisions in the code to look at
- Only the D runs come from SITE. The A3 runs, the D requests and the hash lists always come from W.
- `over the output cap` and `exit N` with N not 0 are faults. The task did not name them.
- `exit 0` with an answer that is not complete JSON is `noAnswer` (cut), also for an empty model.json.
- `timed out` is `noAnswer`, also if model.json is complete JSON.
- A missing run.txt gives two faults in the line: the missing file, and a run with an empty text.
- The total also stops if the number of issues is not 6.

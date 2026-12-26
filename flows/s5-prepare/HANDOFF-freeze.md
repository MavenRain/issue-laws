# Hand-off: part "freeze", third agent (2026-12-25)

W = /Users/oobi/Documents/issue-laws-work. Status: DONE. Arm A3 with the filter A2 is frozen in W/evidence/s2/test (FREEZE.md, FROZEN.sha256).

## Commands of this round

| Command | Exit |
|---|---|
| W/s5-freeze.lang `request`, one run for each of the 6 development names | 0 each |
| W/s5-freeze.lang `compare`: requests equal 6 of 6 | 0 |
| W/s5-freeze.lang `filters`: 6 of 6 equal, 11 laws and 13 laws | 0 |
| W/s5-freeze.lang `copies`: 1 byte is different | 0 |
| W/s5-freeze.lang `freeze`, first run: refused the absolute paths of issues/SHA256.txt, wrote nothing | 1 |
| check with the new case in `lawRooted` and the old `rooted` (RED, PATH_END at lawRooted) | 1 |
| check with the corrected `rooted` (GREEN) | 0 |
| W/s5-freeze.lang `freeze`: 82 files, 2 lines of issues/SHA256.txt equal | 0 |
| W/s5-freeze.lang `verify` | 0 |
| W/s5-freeze.lang `verify` W/out/s5-freeze-check/negative/good.sha256 | 0 |
| W/s5-freeze.lang `verify` W/out/s5-freeze-check/negative/bad.sha256 | 1, as wanted |

`compare` and `filters` ran before the corrections of `allFiles` (2 more files: repair-lang/build/langc and /usr/bin/jq) and of `rooted`. These two definitions are not used by `compare` or `filters`.

## For the next part

- The test runner must import `promptA3`, `schemaA3`, `filterClaims` and `filterFixed`. The frozen entries (`withIssue`, `folder`, `decide`) accept only the 6 development names.
- The command of the test is in FREEZE.md. It has `--no-escape`, and `modelCmd` in issue-laws.lang does not have it. Do not change issue-laws.lang.
- Freeze the runner and the 20 import headers before the first test run.
- If errand-lang or repair-lang is built again, `verify` gives exit 1. The main session decides if the test uses a pinned copy.
- W/s5-freeze-rules.lang is from the first agent, does not pass its check, and no file imports it. It was not removed.
- Do not print a test text, and do not open W/expected/s2-expected.json.

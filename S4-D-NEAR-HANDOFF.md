# S4-D near step: hand-off (2026-12-24). The code is FINISHED. The real embedding has not run.

## State
- s4-d-near-rules.lang and s4-d-near.lang have their real bodies. No stub is left. Nothing is staged.
- RED: evidence/s2/arm-d/red-near.json is valid. `PATH_END` at `lawRoundTrip`, with the stub bodies. The check stops at the first refusal, thus the other 8 laws were not seen in a refusal.
- GREEN: evidence/s2/arm-d/green-near.json, `ok: true`, 1669 of 1669 definitions typed. The field `counts.laws` is 0 in the RED and in the GREEN, thus it does not count the `def law... : Path` laws of this file.
- DRY: evidence/s2/arm-d/near-dry.txt, RESULT PASS, exit 0. Directory: evidence/s2/arm-d/near-dry-1798151485. No model was started.

## What the dry run shows
- Known answer: 6 of 6 issues, far = j+7, middle = j+4, near = j, from the score files after a read.
- Second use of the directory: refused at `mkdir DIR/embed`, exit 1. The parent folder is accepted when it exists; `embed` inside it is the lock.
- A wait that is never quiet: error, exit 1, no directory.
- The 18 real texts pass the input check (`sendable`), thus no text is blank and no text is over the limit.

| issue | characters | embedded | |
|---|---|---|---|
| ron-rs-ron-599 | 883 | 883 | whole |
| paupino-rust-decimal-829 | 1967 | 1623 | cut |
| tafia-quick-xml-1074 | 1084 | 1084 | whole |
| georust-geo-1605 | 1061 | 1061 | whole |
| image-rs-image-2693 | 1070 | 1070 | whole |
| georust-wkt-169 | 845 | 845 | whole |

## Changes in this session, other than the bodies
- `lawSanitized`: the expected texts are literals now, as step 1 of the old hand-off said. No law was removed or made weaker.
- `dryChild` gives a `Script`. `dryRun` and `dryBusy` have the form `entryOf ... onInt`, because the compiler refused the old form (ENTRY_FORM).

## Exports
- s4-d-near-rules.lang: IssueId, DirPath, FilePath, ScoreText, ScoreLine, TableRow, noRead, someRead, nearRoot, nearFileIn, shownScores, readScores, tableHead, sizeCells, cellOf, tableRow.
- s4-d-near.lang: entries `embed` and `dry` (`dryRun` and `dryBusy` are the children of `dry`).

## Not checked
- `embed` with the model, `/usr/bin/uptime` and the pauses of 30 s. By reading only: 60 pauses, thus 61 looks.
- The stop on a blank text and the stop on a vector that is not a unit vector, in a run. `lawUnit` holds the pure rule of the second one.

## NEXT (main session only)
- `/Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s4-d-near.lang embed`, in the background, because the wait can be 30 minutes.
- It writes evidence/s2/arm-d/near/ISSUE.txt (6 files), near/table.md and near/embed/. After a stop, near/embed exists and a second run is refused.

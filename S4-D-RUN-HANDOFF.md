# Arm D runner: hand-off (2026-12-24)
W = /Users/oobi/Documents/issue-laws-work, L = /Users/oobi/Documents/errand-lang/build/langc. All rules of the first prompt stay.
STATE
- W/s4-d-run-rules.lang: the real bodies are in. `L check` ok.
- W/s4-d-run-laws.lang: 11 laws (lawFaultNames is new). lawFrozenFiles had a type error (a list of Int as the index of `listGet`). The statement is the same, only the terms are typed.
- W/s4-d-run.lang: entries freeze, prepare, dry, compare, runs. `L check` ok. No change was necessary.
- W/s4-d-run-test.lang: `alone` (each law alone, in a new directory armD/run-laws-STAMP), `look` (probe), `trial`. `L check` ok. `alone` and `look` were not run.
- armD/red-run.json: 11 lines, one for each law, checked alone against the stubs. The line of lawFrozenFiles is from a second run with only its stub, because the first refusal was the type error.
- armD/green-run.json: `L check --json W/s4-d-run-laws.lang`, ok true. All 4 files pass `L check`.
- `trial`: exit 0 in armD/run-trial-1798151919, with made-up scores and all 6 issues.
  - exit 0: freeze, prepare, compare (only the block is different), dry (6 runs with /bin/cat, the same directories refused, no start without a quiet machine).
  - stopped with exit 1: a second freeze, a changed example hash, a changed request of the last issue, a score file without one example (missingScore). For the hash and the request, no run directory was made.
  - shots.txt of issue 1 = head -n 3 of ORDER.txt, and of issue 6 = tail -n 3.
- Prompt bytes A3 to D in the trial (the real scores will give other sizes; the limit is 7291). Backslashes: 0 in each D prompt.
  ron-rs-ron-599 1705 to 3861, georust-geo-1605 2049 to 4254, image-rs-image-2693 1989 to 4730, paupino-rust-decimal-829 2990 to 5833, tafia-quick-xml-1074 2117 to 4425, georust-wkt-169 1796 to 3984.
NOT CHECKED
- The stop of `dry` for a prompt over 7291 bytes was not run with files, because no trial prompt is that large. Only lawSize and lawAllFit show it.
- The changed example hash was a changed line in a copy of FROZEN.txt. No example file was changed.
- The entries freeze, prepare, dry and compare were not run on the real directories, and `runs` was not run.
NOTES
- FROZEN.txt has the hashes of s4-d-near-rules.lang and s4-d-near.lang. Freeze only when the embedding step is final, because a later change is a STOP.
- `trial` makes a new directory each time and does not remove it. It sleeps 60 s one time.
- Real order: the 6 score files in armD/near, then `freeze`, `prepare`, `dry`, `compare`. The USER decides on `runs`.
Never run `runs` without the USER. No commit, no `git add`.

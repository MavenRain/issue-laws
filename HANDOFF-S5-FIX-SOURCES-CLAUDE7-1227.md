# issue-laws S5: the fix sources are ready, the 24 runs are still next (claude7, 2026-12-27, 07:00)

This file replaces the state and the "Next" list of HANDOFF-S5-RUNS-READY-CLAUDE7-1227.md. Its parts "What is not proved" and "DECISION OF THE USER" stay in force. The part "For the report and for the step after the runs" of HANDOFF-S5-USEFUL-CLAUDE7-1226.md and the "Do not" part of S5-RUNS-CLAUDE7-1226-HANDOFF.md stay in force too.
W = /Users/oobi/Documents/issue-laws-work

## State

- The 24 runs are NOT started (out/s5-test does not exist, 06:59). headers/s2-test.json has the hash in HEADERS.sha256. `s5-run.lang check` exit 0 at about 06:59 (82 + 89 files). The load was 23.86 at 06:47 and 14.17 at 06:59, so `runs` would end with exit 3.
- The earlier S5 work is committed (4ad051c). This step adds s5-fix-rules.lang, s5-fix.lang, s5-fix-test.lang and this file.
- NEW: `s5-fix.lang` with the entries `unpack` and `verify`. It was the missing part of step 4 ("Useful"). The rule in s5-fetch.lang keeps the fix archives packed until the headers are frozen, and they are frozen since 2026-12-26.
- DONE on the real sources: 19 of 19 crates/NAME/fix are unpacked, and the repaired `verify` gives `whole` for each one, exit 0. minijinja#992 has no source (closed decision). No fix file was opened or shown.
- DONE after this file was first written: crates/NAME/harness-fix is there for all 19 (the files are from 07:01 to 07:02). Checked after 07:05 with the offline check of s5-cargo-fetch.lang: 19 of 19 complete. In the same session `verify` of s5-fix.lang gave 19 times `whole`, and `s5-run.lang check` gave exit 0 (82 + 89 files).
- At 07:05 the 24 runs were still not started (no out/s5-test), the header hash was the frozen one, and the load was 29.28 27.36 21.07.
- From now on the entry `verify` of s5-fetch.lang refuses, because it wants the fix archives packed. Use `verify` of s5-fix.lang.

## Evidence

- Laws first: each law refused a wrong or old version of its function before the right one was written.
- s5-fix-test.lang, label run2: 9 pass, 0 FAIL. It has 13 kinds of bad source.
- One independent checker refuted the first version. The diff of macOS gives exit 0 when a file has a different type on the two sides, so a changed source was called whole. Its findings 1 to 4 and the test gaps were repaired before the staged review.
- Before review, repair-mutate on a flat copy killed 5 mutations of sameCount, 1 of isSame and 1 of sourceVerdict.

## Staged review on 2026-12-27

- After the single-reviewer Parley check, the driver and tests share one source selector. The test now checks which issue got each result. Swapping the lost file and the extra file failed the check even though all totals stayed the same.
- The volume here folds case, so `sub` and `SUB` merge. The fixture expects 13 faults and 6 whole sources here, or 12 faults and 7 whole sources when both directories survive. Laws cover both outcomes. A synthetic control used two distinct names on this volume.
- An unreadable test directory exposed its name in a tool error. The verifier now reports the command and exit code without the tool's output when inspecting the source tree. The same probe still failed verification and kept the name private.
- All 9 tests passed after the fixes. All 19 real sources verified again. The frozen input and runner checks passed (82 and 89 files). No model run was started by the review.
- On a copy with the absolute import in s5-fetch-rules.lang made relative, repair-mutate killed all 7 verdict mutations and all 22 mutations of the fixture checks. It offered none for the selector, entry counter or error message. The native laws rejected deliberate errors in all three.

## Known limits of s5-fix.lang, not repaired

- A changed permission bit is not seen.
- The stop for too little disk space does not name an issue.
- Two `unpack` at the same time can put one tree inside the other. `verify` finds that.
- A file name with a newline gives a false fault. None of the 19 has one.

## Next

1. DONE: the download for the fix harnesses, 19 of 19 complete (see State). Do not start it again.
2. The USER starts the 24 runs in a normal terminal window, at a load below 10.00:
   `/Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s5-run.lang runs`
   Exit 3 = start again later. Exit 1 = stop and look. After the start, no rule and no test of "useful" may change.
3. STEP 0 of the next session: are the runs not started, at work, or ended, and with which exit? Compare `shasum -a 256` of headers/s2-test.json with evidence/s2/test/HEADERS.sha256.
   - Not started: nothing is left to build before them. Tell the USER the load, and stop.
   - At work: change nothing, start no build, test or download.
   - Exit 1: look for the cause and report it before any other step.
   - Exit 0: go on with 4.
4. `s5-run.lang` entry `laws`, then step 5 of S2-PROMPT.md.
5. "Useful": the 19 harness-fix crates are complete (point 1), so start with the entries of s5-useful.lang in this order: `dry`, `control`, `laws`, `sum`. Look at the control table before `laws`.

# Hand-off, part `cargo-fetch` (2026-12-26, round 2). Status: steps 1 to 5 DONE

Later on 2026-12-26: `check` gives exit 0 on all three files, the test `main` gives 15 `pass` and no `FAIL`, `dry` gives exit 0 with the merged header file (19 issues), and the hashes of both manifests are as frozen. `fetch` was never started. The text below is from round 2, before this.

Round 2 changed all three files. Only the rules file is checked after the change. The budget hook (`sub-budget`, 127171 tokens) then refused the other two checks, so no test ran in round 2.
Start at "Next steps". The edits are done; do not read all the imported files again, because that used the budget in both rounds.

## Files

- `s5-cargo-fetch-rules.lang`: the pure rules and 12 laws. Checked in round 2, exit 0.
- `s5-cargo-fetch.lang`: entries `dry` and `fetch parent|fix`. Changed in round 2, NOT CHECKED since.
- `s5-cargo-fetch-test.lang`: offline tests, entry `main` without arguments. The entries `dryHere`, `fetchHere` and `fillHere` are its child programs. Changed in round 2, NOT CHECKED and NOT RUN since.

## Round 2: the points of the checker

1. Three FAIL in `main`: the count of "start" is now the count of `startMark`, which is "start own-crate-". Edited, not run.
2. The disk is read before each crate: `fetchWith` now takes a `RoomReader`, and `fetchAt` always gives it `diskNow` (the same `df` reading as before). The new test entry `fillHere` gives a disk that has room until the harness of own-crate-16 is written. The wanted result is a stop after 3 crates. If the disk was read only once at the start, all 19 would run. Edited, not run.
3. The comment about archives in `s5-cargo-fetch.lang` is corrected: no entry opens the archive of a repository revision, and `cargo fetch` itself unpacks the downloaded sources into the cargo home.
4. "Complete" now includes the resolution of `s3-run.lang`. `checkPlan` is: `cargo fetch --offline --locked`, then `cargo generate-lockfile --offline --quiet` with the environment of `inCargo` (imported), then `cargo fetch --offline --locked` again.
   The law is `lawCheckPlan`. RED seen first with stubs: exit 1, `PATH_END` at lawCheckPlan. With the implementation the rules file gives exit 0, `ok` true. The law text is the same in both.
   The test has a made-up registry with `made_reg` 1.0.0 and 1.1.0. The archive of 1.1.0 is missing at first, so the saved lock file is good, but the new resolution must fail. Edited, not run.
5. The hashes in `FROZEN.sha256` and `RUNNER.sha256`: NOT verified, the budget ended first. By a search, neither manifest names an `s5-cargo-fetch` file in the lines that I saw; the search output was cut, and about lines 45 to 85 of RUNNER were not shown.
6. The 4 RED reports: the checker read them, all are `PATH_END`.

## What ran in round 1

1. Laws first, with stub bodies, one copy for each law: the runner ended with exit 0. I saw exit 1 and PATH_END for 7 laws: lawHeaders, lawReading, lawRealPlace, lawPaths, lawCommands, lawManifest, lawStart.
   The output for lawState, lawEndAfter, lawTally and lawRunEnd was cut, and I did not read it. The reports are in `/private/tmp/claude-501/s/293635483594/scratchpad/cf-red/NAME.json` (temporary directory).
2. Then the implementations went in. `mcp__langc__check` on `s5-cargo-fetch-rules.lang`: exit 0, `ok` true. No law was changed after the RED run.
   The report has `"laws":0`, so this counter does not count these laws. The RED run shows that the checker does evaluate them.

## Next steps, in this order

1. `mcp__langc__check` on `/Users/oobi/Documents/issue-laws-work/s5-cargo-fetch.lang`.
2. `mcp__langc__check` on `/Users/oobi/Documents/issue-laws-work/s5-cargo-fetch-test.lang`.
3. `mcp__langc__run` on `s5-cargo-fetch-test.lang`, entry `main`, `timeout_seconds` 600. Wanted: exit 0, 15 lines `pass`, no `FAIL`. It makes a new directory below TMPDIR, prints its name and leaves it there. Note the time: the limit is about one minute, and a complete crate now has 3 cargo calls, not 1.
   Least sure is the test "not complete: no lock file, or a new resolution ...". It assumes that cargo with a `local-registry` selects a version that is in the index without its archive. If own-crate-3 is `SKIPPED` there, first read the `Cargo.lock` of that harness: with `made_reg` 1.0.0, cargo looked at the archives and the fixture is wrong, not the script.
4. `mcp__langc__run` on `s5-cargo-fetch.lang`, entry `dry`. Without `headers/s2-test.json` the wanted result is exit 1 and `is missing`. With it: exit 0 and 38 manifests.
5. `mcp__langc__run` on `/Users/oobi/Documents/issue-laws-work/s5-freeze.lang`, entry `verify`: one time without arguments (FROZEN), one time with the argument `/Users/oobi/Documents/issue-laws-work/evidence/s2/test/RUNNER.sha256`. Exit 0 only if all hashes are equal. I took this from the header of that file and did not read the entry.
6. Do not start the entry `fetch`. It needs the network and belongs to the USER.

## For the USER, only after steps 1 to 5 pass

`/Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s5-cargo-fetch.lang fetch parent`

## Decisions in the code

- `cargocho --help` (0.2.0) lists build, clippy, test, miri, loom and kani, and no fetch. So the script uses plain `/Users/oobi/.cargo/bin/cargo`.
- `fetchCrates` is in `s3-run.lang`, not in `s3-fetch.lang`. Its command cannot be imported alone, and it does not report a failure in its exit code. So lawCommands states the command here: the same cargo home, `fetch` and `--target aarch64-apple-darwin`, plus `--quiet` and an empty `RUSTC_WRAPPER` as in `cargoProbe` of `s3-fetch.lang`.
- Imported from `s3-run.lang`: `cargoHome`, `manifestText`, `harnessOf`, `harnessRows`. The text of `src/lib.rs` is a copy, because it is inside `oneHarness`.
- Complete means: the saved manifest is the wanted text, and the 3 commands of `checkPlan` exit 0. The same check runs after each download, so an exit 0 of the download is not enough.
- The check writes `Cargo.lock` again in the harness, as `oneHarness` of `s3-run.lang` does later. If the new resolution selects a crate that is not there, the next `cargo fetch` uses that lock file and downloads it.
- The disk is read before each crate, also before a complete one. So a second start stops below the floor, even if all crates are complete.
- `fetch fix` looks at all 19 `fix` directories first. If one is missing, it names it, starts nothing and exits 1. For `parent`, a missing directory is one failed crate.
- Limits: 600 s for each download, 120 s for each offline check. The downloads alone take at most 11,400 s.
- `dry` shows both revisions of each issue.

## Not tested

- All behavior of the two scripts in their round 2 form, until steps 1 to 4 have run. The checker ran the round 1 form: exits and tallies were as wanted, with 3 FAIL from the wrong count of "start".
- That the two new tests fail on the round 1 behavior (disk read once, no second resolution). No mutant was run.
- The real download, the network and the real manifests.
- The exact disk boundary (31764480 and 31764479) is in lawDisk of `s5-fetch-rules.lang`. The tests only use a floor of 0 and a floor above the free space.
- `langc fmt` and `repair-mutate` were not run.

## Open

- `headers/s2-test.json` was not there for the checker of round 1. I did not look in round 2.
- `oneHarness` in `s3-run.lang` later runs `cargo generate-lockfile --offline`, which resolves again. The check now does the same for each crate, but the cargo home grows with each later crate. A second start of `fetch` after all 19 are fetched checks each one again with the full cargo home.
- `harnessRows` changes a line end to `@n@`, and `manifestText` changes it back only in `patch`. So `dep` must be on one line in the headers.
- errand-lang has no newtype. The paths, names, manifest texts and dependency lines are named Text, the exit codes are Nat and the disk sizes are Int. The choices are sum types.
- I changed no frozen file. `s3-fetch.lang`, `s3-run.lang` and `s2-select.lang` are in `FROZEN.sha256` and are only imported. I did not compare the hashes.

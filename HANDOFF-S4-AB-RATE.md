# Builders 7 to 10 (2026-12-24): the 4 GB limit is connected, gate PASSED, no build was run

STATE: `one` and `rate` can start builds now. This section replaces the older text below where they differ (`memoryLimit` is not `none`). Records of the wrapper: `HANDOFF-S4-RUSTC-WRAPPER.md`. Records of the connection: `HANDOFF-S4-AB-RATE-B9.md`.

## What changed in s4-ab-rate.lang
- `memoryLimit` is the path of `out/s4-rustc-limit/rustc-limit-4096` and its SHA-256. The SHA-256 is compared before each build and in `dry`. A difference stops the run.
- `buildCommand` sets `RUSTC_WRAPPER` (the wrapper) and `RUSTC` (the real rustc) after the variables of `inCargo`, which sets `RUSTC_WRAPPER` to the empty text.
- `rustup which rustc` is asked in the harness directory of each revision. Only one absolute path `.../.rustup/toolchains/NAME/bin/rustc` is accepted. A rustup link or an unclear answer stops the run before the build.
- A build that reaches 600 s: its result is saved, then the run stops. Look for an active rustc outside the sandbox before the next start. "build stopped" and the 10 s limit of a program do not stop the run.
- `USEFUL_DIR/saved/NAME.BIN.rs.txt` has the result line and the program. A later start uses the result again only if the program is the same text. To build a law again, delete its file.

## Gate (`s4-ab-rate-gate.lang all`, exit 0)
- RED: 52 of 52 stubs refused at their law (49 for this file, 3 for `s4-ab-limit.lang`). 16 are new: `lawWrapper` 2, `lawRustc` 4, `lawCommands` 3, `lawBuildEnd` 1, `lawAfter` 2, `lawSaved` 4.
- GREEN: the new and the pinned compiler accept both files.
- `dry a3`: at most 32 builds (ron 4, decimal 6, quick-xml 4, geo 4, image 6, wkt 8). `dry b`: 0 builds (5 lines; georust-wkt-169 has no line with a build count).
- Toolchain: all 12 harness directories give `/Users/oobi/.rustup/toolchains/nightly-aarch64-apple-darwin/bin/rustc`.

## Not tested
A real build with the wrapper, cargocho with `RUSTC` and `RUSTC_WRAPPER`, the output of cargocho when the limit stops a real rustc, and the use of `saved/` in a real run. `withWrapper`, `withRustc`, `orSaved` and `seenFor` are script parts with no law. cargo comes from the working directory of `langc`, not from the harness directory.

## Next commands (NOT RUN)
1. `/Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s4-ab-rate.lang one a3 ron-rs-ron-599` (the control and one law, 4 builds). Read the result before the next command.
2. `/Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s4-ab-rate.lang rate a3` (at most 32 builds).

# Builders 5 and 6 (2026-12-24): both faults repaired, gate PASSED, 4 GB limit NOT set

STATE: `memoryLimit` is still `none`, so `one` and `rate` stop before the first build. No build and no model run was started. This section replaces items 1 to 3 of "Open before a build", the 38 builds and the eight stubs of the older text below.

## What changed
- KILLED BUILD: `Limit := Sum Unit Unit` (`timeLimit`, `buildStopped`). `buildEndOf` on (exit code, output) decides: run it, does not compile, build stopped. "Does not compile" needs an `E ` line and a `FAIL build: ` line, and no `signal: ` text. All other non-zero exits are "build stopped". USEFUL.md has a column for it.
- LAW WITH NO CHECK: `formFor` gives no program, so there is no build and the result is "not evaluable". `dry` writes one comment line in place of the program.
- `buildCommand` has `-j 1`.
- LAW FIRST: ten laws were refused (exit 1, `PATH_END`) with the wrong bodies, before the correct bodies were written: lawLimit, lawTally, lawRow, lawBuildEnd, lawForm, lawBuilds, lawTexts, lawColumns, and lawWanted, lawSeenText in `s4-ab-limit.lang`. Records: `evidence/s2/ab-rate/law-first/`. No law was changed after that.

## The limit test (one time, in the sandbox, record `evidence/s2/ab-rate/limit.txt`)
- (a) `dd` 200 MiB, no limit: exit 0, as wanted.
- (b) `taskpolicy -m 400`: exit 0, as wanted.
- (c) `taskpolicy -m 64`: signal 9, as wanted.
- (d) `taskpolicy -m 64 /usr/bin/time -p` and `dd`: exit 0, NOT as wanted. `dd` finished its block (209715200 bytes).
- Result: the limit stops the program that `taskpolicy` starts, but not a child of it. As a prefix of cargocho it does not limit rustc.

## The gate
`langc run W/s4-ab-rate-gate.lang all`: exit 0. RED 36 of 36 (33 stubs for the rate file, 3 for the limit file). GREEN: both compilers accept both files. `dry a3`: exit 0, 32 builds at most (ron 4, decimal 6, quick-xml 4, geo 4, image 6, wkt 8). `dry b`: exit 0, 0 builds; wkt has "not run". The disk hook did not hold it (41 GiB free).
Prefix search (item 5 below): only in `s4-ab-rate.lang` and `s4-ab-rate-gate.lang`.

## Not tested
- The entries `rate`, `one` and `sums`, and `timedBuild` with a real build.
- The output of cargocho when a limit stops rustc. READ in its source only: for a non-zero exit with no rustc error it prints the stderr text of cargo, not changed; with rustc errors that text is lost.
- `buildCommand`, `verdictText` and `limitedTo` have no law, so they have no stub.

## Left
1. A 4 GB limit that reaches rustc. Idea, not tested: (c) shows that the limit holds for the program that `taskpolicy` starts, so start each rustc through `taskpolicy` (a rustc wrapper of cargo). Check first if a wrapper is already set (sccache). A linker is a child of rustc and stays without a limit. The USER decides on this or on another method.
2. Then the useful rate of A3. Items 4, 6 and 7 of "Open before a build" are still open.

# Hand-off: s4-ab-rate.lang (2026-12-24, builder 4, then the gate pass)

`W` = `/Users/oobi/Documents/issue-laws-work`. The task is part 4 of `S4-AB-SCORE-BRIEF-1224.md`: write and check only, no build.

STATE: the gate PASSED (exit 0). RED 8 of 8, GREEN with both compilers, `dry a3` and `dry b` exit 0. No build and no model run was started. `memoryLimit` is still `none`, so `one` stops before the first build.
The entries `rate`, `one` and `sums` type-check, but they were never run.

## The gate
`/Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s4-ab-rate-gate.lang all "[skip-disk]"`
The disk hook holds the command below 30 GiB (29.6 GiB seen). The marker is approved for this gate command only, not for `errgrep`, and never for a build. `rate` needs free space above the floor.
Records, below `evidence/s2/ab-rate/`: `red/stub-0` to `red/stub-7` (`.lang` and `.json`), `green-new.json`, `green-pinned.json`, `dry-a3.txt`, `dry-b.txt`. All eight stubs were refused with `PATH_END` at their own law.
Repairs (no law was changed): the binder `law` is now `wanted`. `succ` is not a known name, so the counters in `redRows`, `redEnd`, `stubFile`, `dryLaws` and `dryDone` are `Int` with `intAdd`.
RUN_OOM did not come. The fallback (copy `diskOk` and `armASame` into the file, remove the import of `s4-c-rate.lang`) was not necessary.

## The plan of `dry a3`: at most 38 builds
Each issue also has one positive control (1 check), and each row is built on parent and fix.

| issue | bin | filter | law | program |
|---|---|---|---|---|
| ron-rs-ron-599 | ab3_0 | A and A2 | line 21 `returns` | 1 check |
| paupino-rust-decimal-829 | ab3_0 | A and A2 | line 1 `fails` | 1 check |
| paupino-rust-decimal-829 | ab3_1 | A and A2 | line 7 `same_as` | 1 check |
| tafia-quick-xml-1074 | ab3_0 | A and A2 | line 1 `never_panics` | none: no header entry gives a check |
| tafia-quick-xml-1074 | ab3_1 | A and A2 | line 3 `fails` | 1 check |
| tafia-quick-xml-1074 | ab3_2 | A and A2 | line 18 `same_as` | none: no header entry gives a check |
| tafia-quick-xml-1074 | ab3_3 | A and A2 | line 30 `same_as` | none: no header entry gives a check |
| georust-geo-1605 | ab3_0 | A2 only | line 18 `returns` | 1 check |
| image-rs-image-2693 | ab3_0 | A and A2 | line 13 `never_panics` | 1 check |
| image-rs-image-2693 | ab3_1 | A2 only | line 18 `returns` | 1 check |
| georust-wkt-169 | ab3_0 | A and A2 | line 8 `returns` | 1 check |
| georust-wkt-169 | ab3_1 | A and A2 | line 9 `fails` | 1 check |
| georust-wkt-169 | ab3_2 | A and A2 | line 10 `fails` | 1 check |

Builds: ron 4, decimal 6, quick-xml 10, geo 4, image 6, wkt 8.
`dry b`: 0 builds. Five issues have "same laws as A3, not built again", and `georust-wkt-169` has "not run". `out/s4-b/georust-wkt-169` does not exist.

DO NOT OPEN `evidence/s2/arm-a3/useful/dry/*.kab3_*.rs.txt`: they are the control programs, made from the expected laws.

## Open before a build
1. 4 GB LIMIT, not tested. `cargocho 0.2.0 --help` has `--warn`, `--full FILE:LINE`, `-h`, `-V` and no memory option. `taskpolicy` has `[-m <limit>]`; its man page says "Run the program with specified memory limit (in MiB)." The candidate is `some (command ["/usr/sbin/taskpolicy", "-m", "4096"])`.
   The man page says that children inherit the I/O and scheduling policies. It does not say this for `-m`. If each child gets the limit, it is for one process, not for the sum of the two rustc of `-j 2`.
   Smallest test, no build: an errand-lang script with four `procRun` steps on `/bin/dd if=/dev/zero of=/dev/null bs=200m count=1` (200 MiB, one block). (a) no limit: must exit 0. (b) `taskpolicy -m 400`: must exit 0. (c) `taskpolicy -m 64`: must be stopped. (d) `taskpolicy -m 64 /usr/bin/time -p` before `dd`, so that `dd` is a child: must be stopped. Only (d) shows that a rustc child is limited.
2. KILLED RUSTC: `timedBuild` stops the entry only when the command itself is killed. If the limit kills a rustc child, cargo probably ends with a normal non-zero exit code, and the law then gets "not evaluable" (from reading line 95, not tested). Repair this before `memoryLimit` is set, or a memory stop looks like a law that does not compile.
3. LAWS WITH NO PROGRAM: the three quick-xml rows above still give a program with an empty check list (`finish(&[])`), and `rate` builds it (6 of the 38 builds). It is not known which result an empty list gives. If it is "held" on both revisions, the law is counted as "true, does not detect" with no check. Look at `finish` in the harness first.
4. TIME LIMIT: it is not known if `procRun` also stops the children of a build at its limit. If not, a rustc can stay active when the next build starts.
5. BINS: `probe` found no file with the prefixes `kab3_`, `ab3_`, `kabb_`, `abb_` in `crates/*/src/bin`. The search in the `.lang` files was NOT done: the disk hook held `errgrep`. When there is space: `/Users/oobi/.local/bin/errgrep -e kab3_ -e ab3_ -e kabb_ -e abb_ -g '*.lang' -d 1 /Users/oobi/Documents/issue-laws-work`
6. ARM B EQUAL TO A3: "same laws" comes from `cmp` of the `.claims` files. It was not checked separately that `scoresOf` gives two different directories.
7. SANDBOX: `printenv SANDBOX_RUNTIME` gives `1`, exit 0, in a child of errand-lang in the sandbox. That it is absent outside the sandbox was not checked.

## The files
- `s4-ab-rate.lang`: `dry ARM [NAME]`, `rate ARM [NAME]`, `one ARM NAME` (the child), `sums ARM`. Six laws: lawPlaces, lawLimit, lawTally, lawPlan, lawRow, lawIssues.
- `s4-ab-rate-gate.lang`: `probe`, `red`, `green`, `all`. Eight stubs.

## Time limits
- `s4-c-rate.lang`: a run of 10 s at its limit gives "not evaluable" (`s3-run.lang:55`), the same result as a build that fails (`:56`). A build at its limit of 220 s stops the entry (`s3-fetch.lang:10`, `failed "timed out"`). The child for a full issue also has only 220 s (`s4-c-rate.lang:35`, through `withLong`).
- `s4-ab-rate.lang`: build 600 s, run 10 s, child 3 h. A build or a run at its limit gives the result "time limit" with its own column in USEFUL.md. If the parent revision reaches a limit, the fix is not built. If the control reaches a limit, the issue stops with that text.
- A law that never ends also gives "time limit". The record of the law says if it was the build or the program.

## Arm B
`rate b` compares `NAME.a.claims` and `NAME.a2.claims` of the two score directories with `cmp`. If both are equal it copies the finished row and table of A3 with "same laws as A3, not built again". So start `rate a3` first. `georust-wkt-169` gives the row "not run". The script writes nothing below `out/`.

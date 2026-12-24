# Hand-off: the rustc wrapper (builder 8, 2026-12-24). DONE and tested. NOT connected to s4-ab-rate.lang

W = /Users/oobi/Documents/issue-laws-work. No cargo build, no Rust build and no model run was done. Nothing was committed or staged.

**Most important result: the limit does NOT survive an exec (step (c)). `/Users/oobi/.cargo/bin/rustc` is a link to rustup, so a build that uses this path has no memory limit. `RUSTC` must name the real rustc.**

## State
- Laws: 5 of 5 were refused with the wrong bodies, each with `PATH_END` (`lawCommand`, `lawFaults`, `lawPassed`, `lawBuildStopped`, `lawWanted`), then 5 of 5 were accepted. No law was changed. Records: `W/evidence/s2/ab-rate/law-first/wrapper-*` and `W/evidence/s2/ab-rate/green-s4-rustc-limit*.json`.
- `test none` (the test file with no law) was also refused in the red run, for a name: `exactly` is a core name. It is now `wantExit`. The red run was not repeated. The full test file was accepted later.
- `lawPassed` was refused one more time with the first correct body, because `bytesSlice` takes (start, end) and not (start, length). The body was corrected, not the law.
- Binaries, in `W/out/s4-rustc-limit/` (SHA-256 of all six: `W/evidence/s2/ab-rate/wrapper.txt`):
  - `rustc-limit-4096` c1a33b15ec949905e579549033ab9d897760add6ff148ba7c47ffea8cabb519a
  - `rustc-limit-400` 7f111e5e91c598f5d02dbfdcd633eb63f834a8d00047d56058e9e2ffc3c8b6e7
  - `rustc-limit-64` 14e4083ab49c4396dd1101597ddfbb3605e3617be0c2145c8b44837b267d3cc3

## Results (one run, in the sandbox, `W/evidence/s2/ab-rate/wrapper-test.txt`): 7 of 7 steps with a wanted result are as wanted
- (a) limit 400, dd of one 200 MiB block: exit 0.
- (b) limit 64, the same dd: exit 137, `rustc-limit: rustc was stopped (signal: 9)`.
- (c) limit 64, `/usr/bin/env` and then the same dd: **exit 0. The limit is lost at the exec.**
- (d) limit 4096, `rustc --version --verbose`: same exit code, stdout and stderr as without the wrapper (208 bytes). Sysroot: `/Users/oobi/.rustup/toolchains/nightly-aarch64-apple-darwin`. Real rustc (`rustup which rustc`): `/Users/oobi/.rustup/toolchains/nightly-aarch64-apple-darwin/bin/rustc`, 1.96.0-nightly (cf7da0b72 2026-03-30).
- (e) an option that does not exist: exit 1 and the same stderr as without the wrapper.
- (f) 3145728 bytes on each stream, exit 3: the same bytes and the same exit code. Also: over the cap gives 123, no arguments gives 120.
- (g) **orphan: yes.** The wrapper was stopped with SIGKILL after 1 s. Its child (`late`, which writes a file after 4 s; used in place of `/bin/sleep 20`) went on and wrote the file.
- Memory of the wrapper: NOT MEASURED. `/usr/bin/time -l` fails in the sandbox (`sysctl kern.clockrate: Operation not permitted`).

## What the next builder must put in s4-ab-rate.lang
This builder did not open `s4-ab-rate.lang` (not in its list of files). Look at the present types of `memoryLimit` and `buildCommand` first. The laws come first there too.

1. `memoryLimit`: 4096 MiB for each rustc process, given only by the wrapper binary. If `memoryLimit` is now a command in front of cargocho (`/usr/sbin/taskpolicy -m 4096`), replace it with the two settings of point 2. Such a prefix does not limit rustc: the limit is lost at an exec.
2. `buildCommand`: put the settings after `inCargo`, because `inCargo` sets `RUSTC_WRAPPER=` (empty) and the last value is used:

       inCargo (command ["/usr/bin/env", "RUSTC_WRAPPER={work}/out/s4-rustc-limit/rustc-limit-4096", "RUSTC=/Users/oobi/.rustup/toolchains/nightly-aarch64-apple-darwin/bin/rustc", "/Users/oobi/.cargo/bin/cargocho", ... the arguments as now ...])

   Both are necessary. Without `RUSTC=` the wrapper can get the rustup link, and then there is no limit.
3. The toolchain above is the one for the working directory of the test. A `rust-toolchain` file in the checkout can select a different one. Before the first build, run `/Users/oobi/.cargo/bin/rustup which rustc` with the working directory of the build, and stop if the path is not the path in `RUSTC=`.
4. Before the first build, compare the SHA-256 of the wrapper with the value above.
5. `rate`, after a build that reached its time limit: **stop the run (proposal).** Keep the record of that build as "time limit", start no other build, and print that a rustc can still be active. Reason: step (g). The orphan has no time limit, because the 900 s limit is in the dead wrapper. With the next build, two rustc processes could be active, each with up to 4096 MiB. The sandbox hides other processes, so the script cannot look for the orphan.
6. The line of the wrapper after a signal gives `buildStopped` in `buildEndOf` (`lawBuildStopped`), also after a rustc error.

## Decision for the USER
The limit is for each rustc, not for the build. With N jobs the sum can be N x 4096 MiB. To stay at about 4 GB, the build must have one job (for example `CARGO_BUILD_JOBS=1`). It is not known which number of jobs the installed cargocho gives.

## Not tested
- A real cargo or cargocho build with the wrapper, and the limit with the real rustc (only dd was stopped by the limit).
- If cargocho passes `RUSTC` and `RUSTC_WRAPPER` on to cargo. The search for `RUSTC` in `/Users/oobi/.local/lib/cargocho-kanon` gave exit 1 and no text, thus no match. The positive control for that search was DENIED by the hook `successive-bash-guard`, so the search is weak evidence.
- If cargo builds the dependencies again with the new wrapper or the new `RUSTC` path.
- The jobserver of cargo through the wrapper (from the source of errand-lang only: the child gets the open files of the wrapper).

## Not covered
- The linker, build scripts, proc-macro programs that rustc starts, cargo and cargocho have no limit. The memory of the wrapper is extra (it holds up to 16 MiB for each stream).
- The output of rustc comes at the end, not as it is made. Cargo starts dependent crates from messages of rustc, so a build can be slower. This is a deduction, not a measurement.
- The input stream of rustc is empty. A command longer than 65536 bytes cannot start (exit 121).
- `/Users/oobi/.cargo/config.toml` sets `rustc-wrapper = "sccache"`. `RUSTC_WRAPPER` has priority, so these builds do not use sccache.

## Design (no change)
- One binary for each limit, no environment variable, so the limit cannot be changed from outside. The wrapper starts `/usr/sbin/taskpolicy -m LIMIT RUSTC ARGS...` as a child in its own process group.
- Faults of the wrapper: exit 120 no program, 121 cannot start, 122 time limit of 900 s, 123 over the cap of 16777216 bytes for each stream, 124 cannot write. Each has a message on stderr. After signal N: exit 128+N.
- To make the binaries again: `langc run W/s4-rustc-limit-build.lang make`. The entry `red` is only for the wrong bodies. Do not run it now: it would write over the law-first records.
- Not done: the section "Builder 7" in `W/HANDOFF-S4-AB-RATE.md` was not touched.

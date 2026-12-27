# Hand-off: the ends of cargocho (2026-12-26)

State: the cases RAN (main session, 12-26, entries `cases` and `noisy`, exit 0 each). The table has what was seen. The sections below the table are from before the runs. Steps 1, 2 and 4 of "Next" are done, step 5 is not.

Result: no case that did not complete gave exit 0. Each exit 0 had a built file. So no tested end can be read as COMPILES.
Not tested: a signal to cargo itself (only rustc got one), output over the cap (the largest was 133938 bytes, the cap is 400000), the clock while the computer sleeps. The look for processes that are left could not run: `pgrep` has no process list in the sandbox.
Point 8, seen: cargocho changes no file of the crate directory except Cargo.lock, which it makes if it is not there. Plain cargo makes the same file with the same digest. After a stop by `timeout`, a directory `cargocho-*` with `err-1` and `out-1` stays in TMPDIR.

E = /private/tmp/claude-501/s/465332834501/scratchpad/ends-1226 (a scratch directory: a cleanup can delete it)

## Cargocho ends

| Case | Label in `ends.lang` | Exit code seen | Built file seen |
|---|---|---|---|
| 1 good program, no Cargo.lock | `1 good` | 0 | yes |
| 1 again, Cargo.lock exists | `1b` | 0 | yes |
| 1 with plain cargo (shows which files are from cargo) | `1c` | 0 | yes |
| 2 type error | `2` | 101 | no |
| 3 wrapper exit 1, at once and at the compile | `3a`, `3b` | 101, 101 | no, no |
| 4 wrapper SIGKILL to itself, at once and at the compile | `4a`, `4b` | 101, 101 | no, no |
| 5 wrapper SIGABRT to itself, at once and at the compile | `5a`, `5b` | 101, 101 | no, no |
| 6 wrapper sleeps 20.25 s, `timeout 5` | `6` | 124 | no |
| 7 much output: 2500 functions with warnings (59 bytes came out) | `7a`, `7b` | 0, 0 | yes, yes |
| 7 much output: 2500 functions with type errors (133938 bytes came out) | `7c`, `7d` | 101, 101 | no, no |

"At once": the wrapper also stops the first questions of cargo (`-vV`, `--print`). "At the compile": it stops only the rustc call for the crate `compile`.

### Seen
- `/opt/homebrew/bin/timeout` is GNU coreutils 9.11. `nm -u` shows `_setitimer` and `_alarm`. It shows no `timer_create`, `clock_gettime` or `mach_` symbol.
- `/Users/oobi/.cargo/bin/cargocho` is a `sh` file that does `exec` of `/Users/oobi/.local/lib/cargocho-kanon/app/bin/cargocho-kanon`, which does `exec` of node with `cli.mjs`. VERSION: cargocho-kanon 9c596fc, kanon 45f7440.

### Not clear
- Point 9, the clock: the symbols do not show which timer `setitimer` gets, or if the timer counts the time while the computer sleeps. `/usr/share/man/man2/setitimer.2` does not exist here.

### Only read, not tested
- `s5-compile-rules.lang` lines 249 to 251 and 545, `s5-compile.lang` line 57: only exit 0 gives COMPILES, and then the text of the build is not examined. Exit 124 gives TIME. A signal, a time-out of procRun, too much output (stdout over 400000 bytes or stderr over 100000 bytes) and a failed start do not give COMPILES. So a false COMPILES needs an exit 0 from cargocho.
- `/Users/oobi/Documents/cargocho-kanon/src/main.kan` lines 364 to 380: a signal or an out-of-range code of cargo becomes exit 1, and a spawn error goes to the process error, also exit 1. `mainReport`, which gets the code for all other ends, was not read. The source was not compared with the installed `cargocho.wasm`.
- `reactor.mjs` lines 62 to 108 (installed copy): cargo starts in its own process group. After an interruption, that group gets the signal, and SIGKILL 250 ms later. Lines 119 and after were not read.
- `cli.mjs` line 22 (installed copy): a fault of the runtime gives exit 2.
- Point 8: `main.kan` lines 239 to 260 and 388 to 402 make a directory `cargocho-*` under a temporary root for the two captures, and delete it with `/bin/rm -rf` before the text is printed. The source says that a crash before this step leaves it behind. If no root permits the directory, the exit is 1. No comparison of the crate directory was made.

## What is ready
- `E/ends.lang`: `mcp__langc__check` gives exit 0. Its JSON line has `"laws":0`, although the file has 5 `law` definitions; the cause was not examined. Only `lawCommandsFrom` and `lawIsCompile` were checked and refused before their implementation; the other 3 were written together with it. Entries: `cmds`, `prepare`, `cases`, `noisy`, and the four wrapper entries.
- `prepare` ran with exit 0. `E/bin` has the 8 wrappers. The four for exit 1, sleep and pass are Errand programs. The four for KILL and ABRT are `sh` files of 2 or 3 lines, because the task gives `kill -KILL $$`.
- The build command has the form of `lawLimitedBuild` with `lawInGroup`. Two differences: `TMPDIR=E/tmp` is set outside `timeout`, to show what cargocho leaves there, and case 6 has `timeout 5`.

## Next
1. `mcp__langc__run`: program `E/ends.lang`, entry `cases`, timeout_seconds 600. It prints for each case the end, the sizes, 170 characters of each stream, the built file, and the content of `E/tmp`. For 1, 1b and 1c it also prints the names and digests of the crate files before and after. At the end it looks for processes that are left.
2. The same with entry `noisy`. 7a and 7c have the output caps of the check. 7b and 7d have caps of 20000000 bytes, to show the real exit code. This entry was checked but never run.
3. If a result is cut by the size guard, read the saved file in small spans.
4. Replace each "not run" in the table. For each case, say if exit 0 came without a built file.
5. Read `mainReport` in `main.kan` (`mainReport r out err success code`) and `reactor.mjs` from line 119, 60 lines at most.

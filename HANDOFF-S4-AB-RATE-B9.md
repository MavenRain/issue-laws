# DONE by builder 10 (2026-12-24). The correct bodies are in, the gate passed (exit 0, RED 52 of 52, `dry a3` 32 builds, `dry b` 0 builds)

`lawBuildEnd`, `lawAfter` and `lawSaved` were refused at their own law (`PATH_END`) in the law-first records, before their bodies were corrected. All 12 harness directories give the same nightly rustc. No build was run. Current state and the next commands: the top of `HANDOFF-S4-AB-RATE.md`. The text below is history: `s4-ab-rate.lang` does not have wrong bodies now.

# Hand-off: builder 9 (2026-12-24), the rustc wrapper in s4-ab-rate.lang. State at that time: law first, not done

W = /Users/oobi/Documents/issue-laws-work. No cargo build, no Rust build, no model run, no git, no delete. The hook `sub-budget` stopped the builder (7 calls, 115k context).

**`s4-ab-rate.lang` has WRONG BODIES on purpose. Its laws are refused, so the entries cannot run now. Do not remove or change a law to make them run: with the present bodies a build has no memory limit.** The gate was NOT run. `s4-ab-rate-gate.lang`, `s4-ab-stage.lang` and `HANDOFF-S4-AB-RATE.md` are not changed.

## Done in s4-ab-rate.lang
- Types, laws and the script parts (not the pure bodies) are written: `withWrapper`, `withRustc`, `evaluateIn`, `timedBuild` (now with `PlacedSeen`), `orSaved`, `seenFor`, `measuredFor`, `dryBuilt`, `one` (makes `saved/`), and the 3 h message of `buildChild`.
- `memoryLimit` is now a pair: the path of rustc-limit-4096 and its SHA-256. It is compared before each build and in `dry`.
- `dry` prints `RUSTC NAME parent PATH` and `RUSTC NAME fix PATH`.
- Time limit of a build: the result file of the law and `saved/` are written, then the run stops with the text `rustcActive`. "build stopped" and the 10 s limit of a program do not stop the run.
- Second start: the old code did not use saved rows. New: `USEFUL_DIR/saved/NAME.BIN.rs.txt` has the result line, then the program. The result is used again only if the program is the same text. "time limit" and "build stopped" are used again too. To build a law again, delete its file.

## Law first
Record names: `evidence/s2/ab-rate/law-first/connect-red-LAW.lang` and `.json` (each file has only one of the new laws).
- `none` (no new law): exit 0, so all types are correct with the wrong bodies.
- `lawWrapper`, `lawRustc`, `lawCommands`: refused, exit 1, `PATH_END` at their own law.
- `lawBuildEnd`, `lawAfter`, `lawSaved`: were run, but their lines were cut from the output and NOT READ. Look at the `ok` and `def` fields of the three .json files before you write the bodies.

## Next: the correct bodies (NOT CHECKED). Replace only the part after `:=`
- wrapperCheck: `fun (m : MemoryLimit) (s : ShasumSeen) => boolIf (boolAnd (isZero (first s)) (textEq (second s) "{second m}  {first m}\n")) wrapperGood wrapperBad`
- firstPart: `fun (sep t : Text) => option "" (fun (h : Text) => h) (listGet (textSplit sep t) 0)`
- toolchainOf: `fun (p : RustcPath) => option "" (fun (rest : Text) => firstPart "/" rest) (listGet (textSplit "/.rustup/toolchains/" p) 1)`
- isRealRustc: `fun (p : RustcPath) => boolAnd (textEq (textSlice p 0 1) "/") (boolAnd (textEq p "{firstPart "/.rustup/toolchains/" p}/.rustup/toolchains/{toolchainOf p}/bin/rustc") (boolAnd (boolNot (textEq (toolchainOf p) "")) (boolNot (textEq (toolchainOf p) ".."))))`
- rustcOf: `fun (s : RustupSeen) => boolIf (boolAnd (isZero (first s)) (boolAnd (textEq (second s) "{firstPart "\n" (second s)}\n") (isRealRustc (firstPart "\n" (second s))))) (some (firstPart "\n" (second s))) none`
- rustcQuestion: `fun (n : CrateName) (rev : Revision) => command ["/usr/bin/env", "-C", harnessOf n rev, "RUSTUP_AUTO_INSTALL=0", "/Users/oobi/.cargo/bin/rustup", "which", "rustc"]`
- buildCommand: `fun (n : CrateName) (rev : Revision) (bin : BinName) (rustc : RustcPath) => inCargo (command ["/usr/bin/env", "RUSTC_WRAPPER={first memoryLimit}", "RUSTC={rustc}", "/Users/oobi/.cargo/bin/cargocho", "build", "--", "--offline", "-j", "1", "--manifest-path", "{harnessOf n rev}/Cargo.toml", "--bin", bin])`
- hasSignal: put back the search text `signal: ` in place of `signal: 9, SIGKILL`.
- afterStep: `fun (w : StepPlace) (e : StepEnd) => either (fun (_ : Unit) => either (fun (l : Limit) => either (fun (_ : Unit) => stopRun) (fun (_ : Unit) => goOn) l) (fun (_ : Outcome) => goOn) e) (fun (_ : Unit) => goOn) w`
- savedText: `fun (line : ResultLine) (p : RustProgram) => "{line}\n{p}"`
- resultFrom: `fun (t : EndText) => boolIf (textEq t "time limit") (limitResult timeLimit) (boolIf (textEq t "build stopped") (limitResult buildStopped) (meant t))`
- savedResult: `fun (p : RustProgram) (t : SavedText) => boolIf (textEq t (savedText (firstPart "\n" t) p)) (bind (listGet (textSplit "\t" (firstPart "\n" t)) 4) (fun (e : EndText) => some (pair (firstPart "\n" t) (resultFrom e)))) none`

## Next: the gate, then the rest
1. In `rateStubs` of `s4-ab-rate-gate.lang`, one or more wrong bodies for each function above. The present wrong bodies can be used as stubs (`firstPart`, `toolchainOf`, `isRealRustc`, `rustcOf` for lawRustc; `wrapperCheck` for lawWrapper; `rustcQuestion`, `buildCommand` for lawCommands; `hasSignal` for lawBuildEnd; `afterStep` for lawAfter; `savedText`, `resultFrom`, `savedResult` for lawSaved). More stubs that are useful: `buildCommand` with the two settings before `inCargo`; `afterStep` that stops the run for each limit; `savedResult` that does not compare the program. No old stub names `memoryLimit` or a changed type.
2. `countLines` in the gate shows only lines with " builds". Add the lines with "RUSTC ".
3. `/Users/oobi/Documents/errand-lang/build/langc check --json W/s4-ab-rate.lang`, then `/Users/oobi/Documents/errand-lang/build/langc run W/s4-ab-rate-gate.lang all` (timeout 240000). Wanted: exit 0, `dry a3` 32 builds, `dry b` 0 builds.
4. `stepFiles` in `s4-ab-stage.lang`: add "S4-B-RESUME4-PROMPT.md", "HANDOFF-S4-RUSTC-WRAPPER.md", "s4-rustc-limit.lang", "s4-rustc-limit-test.lang", "s4-rustc-limit-build.lang" (and this file). Then `langc check --json`, not run.
5. The section "Builders 7 to 9" in `HANDOFF-S4-AB-RATE.md`, in place of the text "Builder 7" at the top (that text is out of date).

## Toolchains (rustup 1.29.3, `env -C HARNESS_DIR RUSTUP_AUTO_INSTALL=0 rustup which rustc`)
- Read, `/Users/oobi/.rustup/toolchains/nightly-aarch64-apple-darwin/bin/rustc`: ron parent and fix, decimal parent and fix, quick-xml parent, wkt fix.
- Run, but the output was cut and not read: quick-xml fix, geo, image, wkt parent. `dry a3` will print all 12.
- The question is asked in `crates/NAME/harness-REV` (the crate that is built). The source checkouts are `crates/NAME/parent` and `crates/NAME/fix`, beside it. A `rust-toolchain` file there does not select the toolchain of the harness. No such file was found for image and wkt; the listing for the other four was not read.
- cargo itself still comes from the working directory of `langc`, not from the harness directory. If the two toolchains are different, cargo and rustc are of different versions. For the paths that were read they are the same.

## Commands after the gate (NOT RUN)
- `/Users/oobi/Documents/errand-lang/build/langc run W/s4-ab-rate.lang one a3 ron-rs-ron-599`. There is no entry for only a control: this makes the control and one law, 4 builds.
- `/Users/oobi/Documents/errand-lang/build/langc run W/s4-ab-rate.lang rate a3`: 32 builds at most.

## Not tested
A real build with the wrapper, cargocho with `RUSTC` and `RUSTC_WRAPPER`, the output of cargocho when the limit stops a real rustc, and the reuse of `saved/` in a real run. `withWrapper`, `withRustc`, `orSaved` and `seenFor` are script parts with no law.

## Traps
- A second `errgrep` call is denied by `successive-bash-guard`. `langc run` calls passed. Put searches in the script.
- The scratch scripts of this builder are in /private/tmp/claude-501/s/078634316916/scratchpad/ (`first9.lang look PHASE` writes the law-first records; use `connect-green` as PHASE after the bodies).

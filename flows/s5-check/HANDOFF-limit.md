# Can a rustc go on after the time limit of a build? (2026-12-26)

ANSWER: not seen. `timeout` stopped 37 builds with the commands of the script, and no rustc of them went on. The check is not blind: two controls show a rustc that goes on. The stop needs TERM to reach our wrapper. A wrapper that gets KILL first leaves its rustc.

HOW IT STOPS (from the source)
- langc handles INT and TERM (run.c 37-49, 342-348). In procRun it then sends KILL to the process group of its child (cmd_proc.c 385-401, 461, 524, 818). It does not handle HUP or KILL: it ends, and the child goes on.
- When procRun reaches its own limit or its output cap, it sends KILL to the group of its child, with no TERM before (cmd_proc.c 832-841). A process in another group goes on.
- cargocho starts cargo in a group of its own, so `timeout` does not reach cargo. cargocho gets TERM and sends it to the group of cargo, and KILL after 250 ms (~/.local/lib/cargocho-kanon/kanon/runtime/reactor.mjs 71, 92-107, 117). That is why arm 2 (`--foreground`) also stopped rustc.
- In the second build (plain cargo), cargo and the wrapper are in the group of `timeout` and get TERM from it.

OUTPUT (own-crate-17, the macro waits 15 s)
- Control `timeout -s CONT 12`, cargocho: early.txt 12:11:19, late.txt 12:11:34.
- `timeout -s KILL 12`, cargocho: ended 12:12:13, late.txt 12:12:19. So a rustc went on.
- `timeout --foreground 3`, plain cargo: exit 124, late.txt not there at the limit, there 17 s later. So a rustc went on.
- `timeout 12`, cargocho: exit 124 at 12:14:24, no late.txt at 12:14:49.
- `timeout 3` (first run 12): cargocho 15 runs, 15 more with 10 busy processes, plain cargo 6 runs: each exit 124 with early.txt, no late.txt 17 s after the last run.

PATHS THAT LEAVE A RUSTC
- procRun ends before `timeout`. Run with 5 s and 12 s, plain cargo: late.txt was there 17 s later. The script has 930 s and 900 s, so this needs a `timeout` that does not end in 30 s.
- Output over the cap of 400000 bytes: the same KILL, not run. In both cases the script calls `stray`: it stops, keeps RUNNING and says that cargo and rustc can go on.
- A stop from outside: known, not run.
- Text to correct: s5-compile-rules.lang line 502 and s5-compile.lang line 3 say that `timeout` stops the whole build. For cargocho, that is cargocho's work.

NOT DONE (the budget hook stopped the session)
- The lines below ran in a program of their own, not in the test file. Run `mcp__langc__check` on the test file after the edit.
- Plain cargo with busy processes: not run. It has the least time: cargo ends at TERM, then procRun sends KILL to the group with the wrapper. The load of the 15 busy runs was not measured.
LINES FOR s5-compile-test.lang. After line 7:
```
import "s5-compile-rules.lang" (groupTool, questionCommand, plainText, limitedBuild, wrapperPath)
```
After line 134 (`no rustc of the stopped build is left`). These steps ran on ROOT: 6 pass, 0 FAIL.
```
  tryRun "the files of the slow macro are deleted" (command ["/bin/rm", "-f", "{crateDir r 17}/killer/early.txt", "{crateDir r 17}/killer/late.txt"]) 0 (counts []),
  putText "{crateDir r 17}/parent/src/lib.rs" "{goodLibrary}killer::wait!();\n" (longRun "control: only the first process is stopped at the limit" (listAppend (command [groupTool, "--foreground", "12"]) (limitedBuild (wrapperPath r) (questionCommand "{r}/crates" "own-crate-17" plainText))) 124 (counts [])),
  putText "{crateDir r 17}/parent/src/lib.rs" (libraryOf 17) (tryRun "control: rustc has not ended at the limit" (command ["/bin/test", "-e", "{crateDir r 17}/killer/early.txt", "-a", "!", "-e", "{crateDir r 17}/killer/late.txt"]) 0 (counts [])),
  longRun "control: a wait of 25 s" (command ["/bin/sleep", "25"]) 0 (counts []),
  tryRun "control: the check sees a rustc that goes on" (command ["/bin/test", "-e", "{crateDir r 17}/killer/late.txt"]) 0 (counts []),
  tryRun "control: its files are deleted" (command ["/bin/rm", "-rf", "{crateDir r 17}/killer/early.txt", "{crateDir r 17}/killer/late.txt", "{crateDir r 17}/harness-compile/target"]) 0 (counts []),
```

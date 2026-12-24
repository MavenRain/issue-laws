# Arm D, example set: hand-off (2026-12-24)

Author: a builder agent. It opened no issue text, model output, marks or expected law.
It stopped at the hook `[sub-budget]` (6 calls, 110614 context) during code reading. The hook also refused `S4-D-SET-NOTES.md`, so that file does not exist and this file has its content.

## State
- Deliverable 1 (12 examples, ORDER.txt): NOT WRITTEN. The plan is below.
- Deliverable 2 (`s4-d-set-check.lang`, entries `check` and `red`): NOT WRITTEN. No check output exists. No law exists.
- Real issues compared: 0.

## Files opened (code only, line ranges)
- `s4-a3.lang` 37-155; `issue-laws.lang` 1-94, 153-271, 309-323; `s4-a3-lists.lang` all; `s2-select.lang` all; `s3-fetch.lang` all; `s4-places.lang` 1-101; `errand-lang/SKILL.md`.
- Names only: definition heads of `issue-laws.lang` (the heads of some laws show short fixtures, for example `ByteSize(1).to_string()`), `ls` of W, `evidence`, `evidence/s2`, `evidence/s2/issues`, `evidence/s2/pool`, and role, count, keys and ids of `selection.json`.
- Exposure to declare: `s3-fetch.lang` 41-51 has a few function and type names of the 6 development crates (`simplify_vw`, `from_mime_type`, `to_f32`). They are not issue text. The plan below uses none of them.

## Answer form (read from the decoder)
- One line: `{"claims":[{"line":N,"kind":K,...}]}`, at most 12 items, no other field. ZERO CLAIMS IS LEGAL: `{"claims":[]}` (`minItems` 0). So all 12 examples are possible.
- Fields after `line` and `kind`: returns `call`, `value`; fails `call`; never_panics `function`; same_as `function`, `other`; round_trip `first`, `then`.
- `line` is a nonblank line of the issue, from 1. `call` is the exact source text `callee(args)`. For `fails`, a call must not end in `.unwrap()` or `.expect(..)`.
- A function name has letters, digits, `_` and `::` only. `ring.pop` is not a function name. Outside backticks a name needs `_` or `::`.
- A value is a number, `true`, `false`, `None`, a `[..]` list, or a whole call text such as `Some(4)`, inside code.
- Safest form: call and value in backtick spans of one prose line, as in: `slot_after(7, 8)` should return `0`. The scan of `let` lines and comments in a fence was not read.
- The prompt puts the issue, with numbered lines, between `<|im_start|>user` and `<|im_end|>`. Do not use `<|`, `|>`, `<think`, `<tool_call`, `<tool_response` or `[end of text]`.

## Plan of the 12 (made up from general knowledge; name: crate; claims)
1. ring-slot-wrap: loopring; returns `slot_after(7, 8)` = `0` (now 8)
2. iso-week-count: almanacle; returns `iso_weeks_in(2020)` = `53` (now 52), and `iso_weeks_in(2021)` = `52`
3. dice-zero-sides: tumblebone; fails `dice_pool(3, 0)` (now gives a pool)
4. bitset-mark-past-end: flagrow; fails `mark_bit(64, 64)` (now panics)
5. wrap-width-zero: foldcolumn; never_panics `fold_columns`
6. nibble-sum-empty: sumnibble; never_panics `nibble_sum`
7. queue-parallel-order: heapling; same_as `peel_ranked`, `peel_ranked_par`
8. matrix-trace-lanes: gridlet; same_as `trace_sum`, `trace_sum_lanes`
9. furlong-rods: oldmeasure; round_trip `furlongs_to_rods`, `rods_to_furlongs` (1 furlong = 40 rods, exact in this direction only)
10. pack-five-bit-colour: swatchbox; round_trip `pack_rgb5`, `unpack_rgb5`
11. limiter-async-feature: dripbucket; no law (feature request)
12. calc-lexer-docs: sumlexer; no law (documentation question)
- Keep names this specific. `new`, `parse`, `encode` or `len` would probably occur in real issues and fail check d. `palette` is a real repo of the pool.

## Facts for `s4-d-set-check.lang`
- Real texts: `{work}/evidence/s2/issues/{stem}.txt`, stem = `.id | gsub("[/#]"; "-")` from `selection.json` there. 34 ids (6 development, 4 reserve, 24 test) and 34 files on disk by name. bytesize is `{work}/bytesize-212.txt`.
- The synthetic issue was not found. Look at file names in `{work}/issues` (not listed), and `demo` in `issue-laws.lang` line 273.
- TRAP: `decodeClaims` drops a bad item with no error, so a wrong answer looks like an answer with fewer claims. Compare the number of decoded claims with the length of the `claims` array, and require `second (filterClaims ..)` to be empty.
- Decoder: `decodeClaims (candidatesOf text) answer`. Arm D has base A3, so test also `decodeClaimsA3 (candidatesA3 text) answer` (`s4-a3.lang`; `candidatesA3` is in `s4-a3-join.lang`).
- Helpers: `command`, `save`, `makeDir`, `say`, `ended`, `failed`, `onInt`, `utf8` in `s2-select.lang`; `withLong` (output cap 400000), `work` in `s3-fetch.lang`; `told` in `s4-a3-lists.lang`. Entries use `entryOf 64000000 0`.

## Next
1. Write the 24 files and ORDER.txt first. 2. Write the laws (RED), then the script. 3. `L check --json W/s4-d-set-check.lang`, `L run W/s4-d-set-check.lang check`, `L run W/s4-d-set-check.lang red`. 4. Write `S4-D-SET-NOTES.md`.
- Budget: reading used it all. With these facts, the next agent need not read the code again. Two agents (set, checker) are safer than one.

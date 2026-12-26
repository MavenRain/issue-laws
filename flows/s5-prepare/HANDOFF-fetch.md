# Hand-off, part `fetch` (2026-12-25, round 2). Status: DONE

The code blocks of the older hand-off are now in the files, so they are not here any more.

## Files

- `s5-fetch-rules.lang`: the pure rules and 16 laws. The check passes.
- `s5-fetch.lang`: entries `dry`, `tarballs`, `one NAME REV`, `unpack`, `verify`, `unpackAt ROOT FLOOR_KIB`, `verifyAt ROOT`. The check passes.
- `s5-fetch-test.lang`: the tests, entry `main LABEL` with a new LABEL for each run. No network.
- `s5-fetch-red.lang`: one check for each law, entry `main LABEL`.
- `out/s5-fetch/laws/red` and `red2`: the RED reports. `out/s5-fetch/tests-run1.txt` and `tests-run2.txt`: the test output. `out/s5-fetch/test-run1` and `test-run2`: the made-up archives.
- Deleted, because they were temporary: `s5-fetch-probe.lang`, `s5-fetch-apply.lang`, `out/s5-fetch/names`.

## What ran

1. `s5-fetch-red.lang main red` with stubs: exit 0. 15 laws refused with PATH_END. `lawCounts` stopped at REFUSE_NAME, because the language refuses the name `Piece`. It is now `TextBit`.
2. `lawCounts` again with its stub: exit 1, PATH_END. Only then the implementations went in.
3. Tests `run1`: exit 1, 2 FAIL. The cause was the test: its hard link archive had a good link. `tar -s` does not change the target of a new hard link, so the test now changes it in a second pass with `@ARCHIVE`.
4. `lawLinks` got 4 more cases: a line with ` link to ` is a hard link for each type letter. Check with the old rule: exit 1, PATH_END. Then the rule was changed.
5. Last state: check of `s5-fetch-rules.lang` exit 0, `s5-fetch.lang` exit 0, `s5-fetch-test.lang` exit 0. `dry` exit 0 with 20 issues and 40 calls. `verify` on W/crates exit 1, which is right before the download. Tests `run2` exit 0, no FAIL.
6. `W/crates`: the list to depth 2 is the same before and after the tests. No file to depth 3 is newer than `s5-fetch-red.lang`.

Not run: `tarballs` and `one`. So the real `gh` call, the redirect and the real archive sizes are not tested. `repair-mutate` was not run.

## For the main session

1. The USER starts this with `!`, because it needs the network and can take more than 600 s:
   `/Users/oobi/Documents/errand-lang/build/langc run /Users/oobi/Documents/issue-laws-work/s5-fetch.lang tarballs`
   Exit 0 only if all 40 files are there. A second start skips the files that are whole.
2. Then `mcp__langc__run` on `s5-fetch.lang`, entry `unpack`, then entry `verify`. No network.
   `unpack` refuses a directory that exists, so a second start exits 1 also when the missing ones are unpacked. `verify` gives the final answer.
   If `unpack` is killed, a directory `NAME/parent.part` can stay. It must be removed by hand before the next start.
3. Do not unpack a fix archive before the headers are frozen.

- Hosts: `api.github.com`, then a redirect to `codeload.github.com` (general knowledge, not seen in a run).
- Limits: 150 s and 250,000,000 bytes for each `gh` call, 240 s for each child program. Bound: 9,600 s for the 40 child programs, 19,260 s with the limits of all local commands.
- Disk floor: 31,764,480 KiB (30 GiB plus 300 MiB), read before each call and before each unpack. In round 1 there were 35,525,312 KiB free. The total size of the 40 archives is not known.

## Facts for the header authors

- `W/headers/s2-dev.json` is a list with one object for each issue: `id`, `dep`, optional `patch`, `imports`, `cases`, `functions`. Each function has `name`, `closure`, `inputs`. In `dep` and `patch`, `../REV` stands for the source directory.
- No field has an expected value. `functions`, `inputs` and `cases` select what is evaluated, so knowledge of the laws could enter there. That is a conclusion from the file. The code that reads the headers was not read.

## Open

- W has no `.gitignore`. `crates/` is untracked and NOT ignored, so `git add -A` would add it. Not changed. The USER decides.
- errand-lang has no newtype. The domain types are named Text, Int or Nat, and the choices are sum types.

# issue-laws

This repository records experiments on laws generated from Rust issues: development runs, and one test on 24 new issues. A law counts as useful when it fails on the parent revision and passes on the fix.

- [A2](evidence/s2/arm-a2/MARKS.md) replayed six saved outputs with a revised contradiction filter. Two of its three additional laws were useful. The filter was designed after inspecting these cases.
- [A3](evidence/s2/arm-a3/MARKS.md) changed candidate extraction. Six of [13 laws](evidence/s2/arm-a3/useful/USEFUL.md) were useful.
- [Arm B](evidence/s2/arm-b/MARKS.md) ranked candidates. It completed five issues and produced the same laws as A3 on those issues. Four of [ten laws](evidence/s2/arm-b/useful/USEFUL.md) were useful. WKT never ran in B and is excluded from this comparison.
- [Arm D](evidence/s2/arm-d/COMPARE.md) added [three worked examples](evidence/s2/arm-d/compare/table.md) to each A3 prompt. Both filters kept the same eight laws, [five of which were useful](evidence/s2/arm-d/useful/USEFUL.md). Arm D [found five of twelve expected laws](evidence/s2/arm-d/MARKS.md). A3 found four with the original filter and six with A2. Each arm ran once per development issue.

## Test result

A3 ran once on each of 24 issues held out from development. A2 was the primary filter. Both filters used the same model outputs. The ranges below are descriptive 95% Wilson intervals.

| Measure | A2 | Original filter (arm A) |
|---|---|---|
| Laws the issue implies (blind labels) | 15 of 34 (28.9 to 60.5%) | 12 of 28 (26.5 to 60.9%) |
| Expected laws found | 7 of 35 (10.0 to 35.9%) | 5 of 35 (6.3 to 29.4%) |
| Useful laws across 18 issues | 7 of 29 (12.2 to 42.1%) | 6 of 24 (12.0 to 44.9%) |
| Correct abstentions on issues without a checkable law | 3 of 4 | 3 of 4 |

A2 kept all 28 laws from the original filter and added six. One additional law detected a fix. The usefulness denominators include 19 unevaluable laws for A2 and 15 for the original filter. Two agents of the same model provided the labels. A blind human check of 10 labels agreed on 7. The [report](evidence/s2/test/REPORT.md) explains the limits of blinding, how the laws cluster by issue, and how alternative readings affect precision.

## Arm E diagnostics

A frozen model wrote repair-lang source directly for eight Rust development issues. The checker rejected all eight programs and all 23 definitions checked individually. On the six issues with frozen development expectations, recall was 0 of 12. No legal laws were emitted, so precision is undefined.

[The marks](evidence/s2/arm-e/MARKS.md) compare arm E with the renderer used in arm A. [The closure tests](evidence/s2/arm-e/CAUSES.md) and [decoded strings](evidence/s2/arm-e/DECODED.md) explain the failures. Appending parentheses fixed one definition. Rendering the same byte strings again produced 17 legal definitions. These experiments on copies leave the original score unchanged.

## Verify a checkout

### A2, A3 and B records

Run these commands from the repository root with the Errand compiler.

```text
../errand-lang/build/langc check --json s4-ab-verify.lang
../errand-lang/build/langc run s4-ab-verify.lang verify
```

The verifier checks the A2 controls and additions, the A3 controls and measurements, and the copies used by B. It compares tables with the parent and fix logs, checks the saved programs against the dry runs byte for byte, and reconstructs the A3 and B summary rows. It reads the recorded evidence without compiling Rust or running a model.

### Arm D inputs

Run from the repository root with Errand and `/usr/bin/shasum`.

```text
../errand-lang/build/langc check --json s4-d-verify.lang
../errand-lang/build/langc run s4-d-verify.lang verify
```

The verifier checks all 36 frozen files in each snapshot and all six request manifests. It also compares each schema with A3 and checks that removing one example block restores the A3 prompt. It reads only checkout files.

The [six run directories](out/s4-d) preserve the model output byte for byte. Even `model.json` includes the completion marker and trailing newlines. Use the [decoded claims](evidence/s2/arm-d/score/SCORE.md) for the comparison. The full workspace check below also verifies the saved run and score hashes.

The [original manifest](evidence/s2/arm-d/pre-review/FROZEN.txt) and [original runner](evidence/s2/arm-d/pre-review/s4-d-run.lang.txt) belong to the recorded rehearsal. The [active manifest](evidence/s2/arm-d/FROZEN.txt) changes only the runner digest. The reviewed runner recomputes the complete list of expected hashes before starting a run. The examples, order, rankings, prompts and schemas are unchanged.

### Arm E diagnostics

Use the Errand and repair-lang compilers. The commands below assume sibling checkouts named `errand-lang` and `repair-lang` with their compilers in `build/langc`. To use other locations, set `ERRAND_LANGC` and `REPAIR_LANGC` to the compiler paths and invoke the corresponding Errand binary. Run from the repository root.

```text
../errand-lang/build/langc check --json s4-e-verify.lang
../errand-lang/build/langc run s4-e-verify.lang verify
```

Verification uses a temporary directory. It removes the recorded suffix from each of the 23 closure copies and checks the SHA-256 of the reconstructed inputs in session order. It checks the original rejections, reproduces the 40 diagnostic files, and compares both generated tables byte for byte. It also checks the three negative controls for `PATH_END` at `lawClosed`, `lawSpelled`, and `lawStaged`. The saved JSON files are records from the original workspace. Their absolute paths, line numbers and declaration counts reflect that run.

## Scope

The prompts and handoffs describe the original experiments. Running the replay, build or model drivers requires the full local workspace, including additional Errand modules, crate sources, raw runs and frozen expectations. Some drivers and recorded diagnostics contain absolute paths from that workspace. The checkout verifiers above run independently of those inputs. The archived negative controls record the original runs and retain their original source and diagnostics.

### D scoring in the full workspace

Use `langc run s4-d-run.lang verifyInputs` to check the frozen request inputs without starting a model. The entries in `s4-ab-site-test.lang` exercise scoring in temporary directories using saved answers. They require `fd`.

- `arm`, `regress` and `trial` check arm selection, the A3 digests and a paired replay. The D trial uses copies of A3 answers. Equal scores test the scorer and say nothing about the effect of adding examples.
- `preflight`, `mixed`, `failure` and `stale` check invalid inputs, incomplete answers, failed writes and stale records.
- `retry`, `orphan` and `stray` check interruption recovery and reject unrelated output changes.

`decide d` checks the selected runs and frozen inputs before writing. It marks the decision pending until the children return verdicts and the inputs are checked again. A single-issue retry must preserve the other issues' output hashes. After a failed child, retry the same issue or replay all six saved answers. `verifyD [SITE]` in `s4-ab-decide.lang` checks the combined decision record, inputs and scores without writing. `score d [SITE]` runs those checks before publishing `SCORE.md`.

### E diagnostics in the full workspace

- `s4-e-close.lang look` runs read-only checks and lists available local evidence.
- `s4-e-close.lang stage` stages the named session files. It leaves Git locks alone.
- `s4-e-diag.lang diag` and `s4-e-causes.lang causes` regenerate the reports in a full experiment workspace. They require the original 23 files under `evidence/s2/arm-e/gate/`. Use `verify` for an isolated replay.
- `s4-e-causes.lang one PATH` tests one known gate file and writes its diagnostic copies. The closed copies include intentional checker failures.

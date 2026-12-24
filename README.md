# issue-laws

This repository records development experiments on laws generated from Rust issues. A law counts as useful when it fails on the parent revision and passes on the fix.

- [A2](evidence/s2/arm-a2/MARKS.md) replayed six saved outputs with a revised contradiction filter. Two of its three additional laws were useful. The filter was designed after inspecting these cases.
- [A3](evidence/s2/arm-a3/MARKS.md) changed candidate extraction. Six of [13 laws](evidence/s2/arm-a3/useful/USEFUL.md) were useful.
- [Arm B](evidence/s2/arm-b/MARKS.md) ranked candidates. It completed five issues and produced the same laws as A3 on those issues. Four of [ten laws](evidence/s2/arm-b/useful/USEFUL.md) were useful. WKT never ran in B and is excluded from this comparison.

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

### Arm E diagnostics

Use the Errand and repair-lang compilers. The commands below assume sibling checkouts named `errand-lang` and `repair-lang` with their compilers in `build/langc`. To use other locations, set `ERRAND_LANGC` and `REPAIR_LANGC` to the compiler paths and invoke the corresponding Errand binary. Run from the repository root.

```text
../errand-lang/build/langc check --json s4-e-verify.lang
../errand-lang/build/langc run s4-e-verify.lang verify
```

Verification uses a temporary directory. It removes the recorded suffix from each of the 23 closure copies and checks the SHA-256 of the reconstructed inputs in session order. It checks the original rejections, reproduces the 40 diagnostic files, and compares both generated tables byte for byte. It also checks the three negative controls for `PATH_END` at `lawClosed`, `lawSpelled`, and `lawStaged`. The saved JSON files are records from the original workspace. Their absolute paths, line numbers and declaration counts reflect that run.

## Scope

The prompts and handoffs describe the original experiments. Running the replay, build or model drivers requires the full local workspace, including additional Errand modules, crate sources, raw runs and frozen expectations. Some drivers and recorded diagnostics contain absolute paths from that workspace. The checkout verifiers above run independently of those inputs. The archived negative controls record the original runs and retain their original source and diagnostics.

- `s4-e-close.lang look` runs read-only checks and lists available local evidence.
- `s4-e-close.lang stage` stages the named session files. It leaves Git locks alone.
- `s4-e-diag.lang diag` and `s4-e-causes.lang causes` regenerate the reports in a full experiment workspace. They require the original 23 files under `evidence/s2/arm-e/gate/`. Use `verify` for an isolated replay.
- `s4-e-causes.lang one PATH` tests one known gate file and writes its diagnostic copies. The closed copies include intentional checker failures.

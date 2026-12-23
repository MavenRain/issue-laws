# issue-laws

This repository records the arm E diagnostic experiment for issue-laws. A frozen model wrote repair-lang source directly for eight Rust development issues. The checker rejected all eight programs and all 23 definitions checked individually. On the six issues with frozen development expectations, recall was 0 of 12. No legal laws were emitted, so precision is undefined.

[The marks](evidence/s2/arm-e/MARKS.md) compare arm E with the renderer used in arm A. [The closure tests](evidence/s2/arm-e/CAUSES.md) and [decoded strings](evidence/s2/arm-e/DECODED.md) explain the failures. Appending parentheses fixed one definition. Rendering the same byte strings again produced 17 legal definitions. These experiments on copies leave the original score unchanged.

## Verify a checkout

Use the Errand and repair-lang compilers. The commands below assume sibling checkouts named `errand-lang` and `repair-lang` with their compilers in `build/langc`. To use other locations, set `ERRAND_LANGC` and `REPAIR_LANGC` to the compiler paths and invoke the corresponding Errand binary. Run from the repository root.

```text
../errand-lang/build/langc check --json s4-e-verify.lang
../errand-lang/build/langc run s4-e-verify.lang verify
```

Verification uses a temporary directory. It removes the recorded suffix from each of the 23 closure copies and checks the SHA-256 of the reconstructed inputs in session order. It checks the original rejections, reproduces the 40 diagnostic files, and compares both generated tables byte for byte. It also checks the three negative controls for `PATH_END` at `lawClosed`, `lawSpelled`, and `lawStaged`. The saved JSON files are records from the original workspace. Their absolute paths, line numbers and declaration counts reflect that run.

## Scope

This is the marks session. The prompts are historical experiment plans. References to other arms, crate sources, raw runs, and frozen expectations refer to the original local workspace. Verification needs none of those files and runs no model.

- `s4-e-close.lang look` runs read-only checks and lists available local evidence.
- `s4-e-close.lang stage` stages the named session files. It leaves Git locks alone.
- `s4-e-diag.lang diag` and `s4-e-causes.lang causes` regenerate the reports in a full experiment workspace. They require the original 23 files under `evidence/s2/arm-e/gate/`. Use `verify` for an isolated replay.
- `s4-e-causes.lang one PATH` tests one known gate file and writes its diagnostic copies. The closed copies include intentional checker failures.

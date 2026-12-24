# Arm D: the set of worked examples is frozen

Date: 2026-12-24, before any embedding run and any model run of arm D.

- Set: `examples/` (12 directories with `issue.md` and `answer.json`, and `ORDER.txt`: 25 files). Hashes: `examples-sha256.txt`.
- SHA256 of `examples-sha256.txt`: 03f135025dea8b35b1e18410880e364fe13d12ecbea0e090b1edc518b61b0a30
- Author: one builder agent. It reported that it opened only its own 12 `issue.md` files. Its brief had the answer form and the 12 planned claims. This is its own report, not a measurement.
- The main session planned the kinds (2 for each of the 5 kinds, 2 with no law) and read the 12 issues. It knew some marks of the development issues. It changed no example.
- No example was changed after the checker ran for the first time.

## Checks
| check | result | record |
|---|---|---|
| 11 negative cases, each refused with the expected tag, and one accepted control | PASS | `set-red-run.txt` |
| a. 12 different names, at most 1200 bytes, no backslash, no model mark | PASS | `set-check-run.txt` |
| b. both decoders keep each claim, and the canonical form is equal | PASS | `set-check-run.txt` |
| b. main kinds 2, 2, 2, 2, 2, 2 | PASS | `set-check-run.txt` |
| c. each text of a claim is on the line that the claim names | PASS | `set-check-run.txt` |
| d. No match for any of 32 names or any trimmed example line of at least 30 bytes in the 37 comparison texts | PASS | `set-check-run.txt` |

The original checker used `s4-d-set-rules.lang` 74a43f980cfacb5e39d9d71847497bc398ece2fd274e85efc3d8c4bdf81da8a1
and `s4-d-set-check.lang` f30fb30140ed212259b850b84b1f87838f392ae5ac3a75b657dbc5fa44554026.
Its builder stopped before it was complete. The main session read its three files, completed `withCopies` and `rightly`, and corrected two faults of the checker:
it counted `SHA256.txt` as an issue, and the control with a long text stopped at the memory limit in the decoders before the size fault was reported.
Law records: `red-set.json`, `green-set.json`, `red-set-check.json` (stub bodies), `red-set-check-files.json` and `red-set-check-form.json`
(the old body put back in a copy, after the correction), `green-set-check.json`.

## Recheck after review

The 25 frozen files still matched their SHA256 manifest on 2026-12-24. The set checker and prompt builder now use the same order parser.
The checker verifies all 34 issue filenames against `evidence/s2/issues/selection.json` and also compares the bytesize issue, the synthetic issue and the demo.
The original check covered 26 names. The recheck includes six additional API references from the worked issues, including the two with empty answers.
The green records and run reports above reflect this recheck. The red records preserve the original failures.

| Revised file | SHA256 |
|---|---|
| `s4-d-set-rules.lang` | `1e19be6adada4b58618c30cdf7ed7aae203bfaa941fc024626112a0a20bbb675` |
| `s4-d-set-check.lang` | `6dbab6a333806d3e19e09c69ea89a1cf3301ffe114e9a1c07b79b586bc2faa17` |

Check d looks for literal substrings. It cannot detect paraphrases or every spelling of a method call.

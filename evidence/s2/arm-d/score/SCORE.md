# Scores of A3 and arm D: claims, decoded and kept

Made by `s4-ab-decide.lang score d` from `evidence/s2/arm-a3/score` and `evidence/s2/arm-d/score`. No marks, precision, recall or causes.
The claims are decoded with the A3 candidates. Each claim has one line for each filter: KEPT, or LOST with the reason.
The two filters are the filter of arm A and the filter A2. Each one has its own column.
A run at its time limit, or an answer that is not complete, has 0 claims. The part at the end names these issues.

## A3

| issue | answer | claims in model.json | decoded | not decoded | kept by the filter of arm A | kept by A2 | items of `fails` not in `calls` |
|---|---|---|---|---|---|---|---|
| ron-rs-ron-599 | complete | 1 | 1 | 0 | 1 | 1 | 0 |
| georust-geo-1605 | complete | 2 | 2 | 0 | 0 | 1 | 0 |
| image-rs-image-2693 | complete | 3 | 3 | 0 | 1 | 2 | 0 |
| paupino-rust-decimal-829 | complete | 5 | 5 | 0 | 2 | 2 | 0 |
| tafia-quick-xml-1074 | complete | 6 | 6 | 0 | 4 | 4 | 0 |
| georust-wkt-169 | complete | 3 | 3 | 0 | 3 | 3 | 0 |

### ron-rs-ron-599

- items of `fails` that are not in `calls`: none
- filter of arm A: 1 of 1 decoded claims kept
- KEPT: line 21: returns: ron::from_str::<u32>("0xAu32") must return Ok(10)
- filter A2: 1 of 1 decoded claims kept
- KEPT: line 21: returns: ron::from_str::<u32>("0xAu32") must return Ok(10)
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

### georust-geo-1605

- items of `fails` that are not in `calls`: none
- filter of arm A: 0 of 2 decoded claims kept
- LOST, it contradicts a different claim on the same call: line 1: fails: line_string.simplify_vw_idx(0.0) must return Err or None, and must not panic
- LOST, it contradicts a different claim on the same call: line 18: returns: line_string.simplify_vw_idx(0.0) must return [0, 1, 2]
- filter A2: 1 of 2 decoded claims kept
- LOST, it contradicts a different claim on the same call: line 1: fails: line_string.simplify_vw_idx(0.0) must return Err or None, and must not panic
- KEPT: line 18: returns: line_string.simplify_vw_idx(0.0) must return [0, 1, 2]
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

### image-rs-image-2693

- items of `fails` that are not in `calls`: none
- filter of arm A: 1 of 3 decoded claims kept
- LOST, it contradicts a different claim on the same call: line 18: returns: ImageFormat::from_mime_type("IMAGE/PNG") must return Some(ImageFormat::Png)
- LOST, it contradicts a different claim on the same call: line 24: fails: ImageFormat::from_mime_type("IMAGE/PNG") must return Err or None, and must not panic
- KEPT: line 13: never_panics: ImageFormat::from_mime_type must not panic on any input
- filter A2: 2 of 3 decoded claims kept
- KEPT: line 18: returns: ImageFormat::from_mime_type("IMAGE/PNG") must return Some(ImageFormat::Png)
- LOST, it contradicts a different claim on the same call: line 24: fails: ImageFormat::from_mime_type("IMAGE/PNG") must return Err or None, and must not panic
- KEPT: line 13: never_panics: ImageFormat::from_mime_type must not panic on any input
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

### paupino-rust-decimal-829

- items of `fails` that are not in `calls`: none
- filter of arm A: 2 of 5 decoded claims kept
- KEPT: line 1: fails: to_f32_is_correctly_rounded() must return Err or None, and must not panic
- KEPT: line 7: same_as: to_f32 and parse must give the same result on every input
- LOST, it repeats an earlier claim: line 8: fails: to_f32_is_correctly_rounded() must return Err or None, and must not panic
- LOST, it repeats an earlier claim: line 9: fails: to_f32_is_correctly_rounded() must return Err or None, and must not panic
- LOST, it repeats an earlier claim: line 10: fails: to_f32_is_correctly_rounded() must return Err or None, and must not panic
- filter A2: 2 of 5 decoded claims kept
- KEPT: line 1: fails: to_f32_is_correctly_rounded() must return Err or None, and must not panic
- KEPT: line 7: same_as: to_f32 and parse must give the same result on every input
- LOST, it repeats an earlier claim: line 8: fails: to_f32_is_correctly_rounded() must return Err or None, and must not panic
- LOST, it repeats an earlier claim: line 9: fails: to_f32_is_correctly_rounded() must return Err or None, and must not panic
- LOST, it repeats an earlier claim: line 10: fails: to_f32_is_correctly_rounded() must return Err or None, and must not panic
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

### tafia-quick-xml-1074

- items of `fails` that are not in `calls`: none
- filter of arm A: 4 of 6 decoded claims kept
- KEPT: line 1: never_panics: Text::from must not panic on any input
- KEPT: line 3: fails: Text::from("café").trimmed() must return Err or None, and must not panic
- LOST, it says nothing: line 10: returns: Text::from("café").trimmed() must return Text::from("café").trimmed()
- LOST, it repeats an earlier claim: line 16: fails: Text::from("café").trimmed() must return Err or None, and must not panic
- KEPT: line 18: same_as: Text::new and Text::from must give the same result on every input
- KEPT: line 30: same_as: Text::from and Text::new must give the same result on every input
- filter A2: 4 of 6 decoded claims kept
- KEPT: line 1: never_panics: Text::from must not panic on any input
- KEPT: line 3: fails: Text::from("café").trimmed() must return Err or None, and must not panic
- LOST, it says nothing: line 10: returns: Text::from("café").trimmed() must return Text::from("café").trimmed()
- LOST, it repeats an earlier claim: line 16: fails: Text::from("café").trimmed() must return Err or None, and must not panic
- KEPT: line 18: same_as: Text::new and Text::from must give the same result on every input
- KEPT: line 30: same_as: Text::from and Text::new must give the same result on every input
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

### georust-wkt-169

- items of `fails` that are not in `calls`: none
- filter of arm A: 3 of 3 decoded claims kept
- KEPT: line 8: returns: w.to_string() must return "POINT(1 2)"
- KEPT: line 9: fails: wkt::Wkt::<f64>::from_str("POINT(1 2))") must return Err or None, and must not panic
- KEPT: line 10: fails: wkt::Wkt::<f64>::from_str("POINT(1 2) foo") must return Err or None, and must not panic
- filter A2: 3 of 3 decoded claims kept
- KEPT: line 8: returns: w.to_string() must return "POINT(1 2)"
- KEPT: line 9: fails: wkt::Wkt::<f64>::from_str("POINT(1 2))") must return Err or None, and must not panic
- KEPT: line 10: fails: wkt::Wkt::<f64>::from_str("POINT(1 2) foo") must return Err or None, and must not panic
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

## Arm D

| issue | answer | claims in model.json | decoded | not decoded | kept by the filter of arm A | kept by A2 | items of `fails` not in `calls` |
|---|---|---|---|---|---|---|---|
| ron-rs-ron-599 | complete | 1 | 1 | 0 | 1 | 1 | 0 |
| georust-geo-1605 | complete | 1 | 1 | 0 | 1 | 1 | 0 |
| image-rs-image-2693 | complete | 1 | 1 | 0 | 1 | 1 | 0 |
| paupino-rust-decimal-829 | complete | 1 | 1 | 0 | 1 | 1 | 0 |
| tafia-quick-xml-1074 | complete | 1 | 1 | 0 | 1 | 1 | 0 |
| georust-wkt-169 | complete | 3 | 3 | 0 | 3 | 3 | 0 |

### ron-rs-ron-599

- items of `fails` that are not in `calls`: none
- filter of arm A: 1 of 1 decoded claims kept
- KEPT: line 37: fails: ron::from_str::<u32>("0xAu32") must return Err or None, and must not panic
- filter A2: 1 of 1 decoded claims kept
- KEPT: line 37: fails: ron::from_str::<u32>("0xAu32") must return Err or None, and must not panic
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

### georust-geo-1605

- items of `fails` that are not in `calls`: none
- filter of arm A: 1 of 1 decoded claims kept
- KEPT: line 21: same_as: simplify_vw and simplify_vw_idx must give the same result on every input
- filter A2: 1 of 1 decoded claims kept
- KEPT: line 21: same_as: simplify_vw and simplify_vw_idx must give the same result on every input
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

### image-rs-image-2693

- items of `fails` that are not in `calls`: none
- filter of arm A: 1 of 1 decoded claims kept
- KEPT: line 18: returns: ImageFormat::from_mime_type("IMAGE/PNG") must return Some(ImageFormat::Png)
- filter A2: 1 of 1 decoded claims kept
- KEPT: line 18: returns: ImageFormat::from_mime_type("IMAGE/PNG") must return Some(ImageFormat::Png)
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

### paupino-rust-decimal-829

- items of `fails` that are not in `calls`: none
- filter of arm A: 1 of 1 decoded claims kept
- KEPT: line 22: same_as: to_f32 and parse must give the same result on every input
- filter A2: 1 of 1 decoded claims kept
- KEPT: line 22: same_as: to_f32 and parse must give the same result on every input
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

### tafia-quick-xml-1074

- items of `fails` that are not in `calls`: none
- filter of arm A: 1 of 1 decoded claims kept
- KEPT: line 28: never_panics: Text::from must not panic on any input
- filter A2: 1 of 1 decoded claims kept
- KEPT: line 28: never_panics: Text::from must not panic on any input
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

### georust-wkt-169

- items of `fails` that are not in `calls`: none
- filter of arm A: 3 of 3 decoded claims kept
- KEPT: line 8: fails: wkt::Wkt::<f64>::from_str("POINT(1 2),POINT(3 4)") must return Err or None, and must not panic
- KEPT: line 9: fails: wkt::Wkt::<f64>::from_str("POINT(1 2))") must return Err or None, and must not panic
- KEPT: line 10: fails: wkt::Wkt::<f64>::from_str("POINT(1 2) foo") must return Err or None, and must not panic
- filter A2: 3 of 3 decoded claims kept
- KEPT: line 8: fails: wkt::Wkt::<f64>::from_str("POINT(1 2),POINT(3 4)") must return Err or None, and must not panic
- KEPT: line 9: fails: wkt::Wkt::<f64>::from_str("POINT(1 2))") must return Err or None, and must not panic
- KEPT: line 10: fails: wkt::Wkt::<f64>::from_str("POINT(1 2) foo") must return Err or None, and must not panic
- gate, filter of arm A: exit 0, accepted by repair-lang, or no law to check
- gate, filter A2: exit 0, accepted by repair-lang, or no law to check

## Arm D: issues with no complete answer

none

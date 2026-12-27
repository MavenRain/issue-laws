# Hand-off: one set of rules for the 19 headers

State: NO PART IS CHANGED YET. The rules are decided for all 19 headers, and the edits below are ready. The sub-budget hook stopped the worker (7 messages with tool calls, 130k context) before the edits. Nothing was compiled. All results are by reading.

W = /Users/oobi/Documents/issue-laws-work. P = W/flows/s5-headers/parts. C = W/crates.

## 1. What the harness demands of a result type

Source: W/harness/issue_harness/src/lib.rs and W/s3-adapter.lang.

| Check | Demand | Where |
|---|---|---|
| returns, same_as, round_trip | `*left == *right` needs PartialEq between the two types. `compared` needs Debug on both (`?Sized` is allowed). | adapter 63, 64; lib.rs 79 to 90 |
| fails, and returns with `Err(..)` or `None` | The type must be Result or Option (trait `Failing`). No bound on T or E: no Debug, no PartialEq. | adapter 51, 65; lib.rs 51 to 69 |
| never_panics | None. The adapter writes `let _value = CALL;`. | adapter 65; lib.rs 94 |
| all | No UnwindSafe and no 'static: `case` uses `AssertUnwindSafe`. | lib.rs 106 to 109 |

- `returns` and `fails` use the call text of the claim, not the closure (adapter 61). Thus `.map_err` in a header has an effect only on same_as, round_trip and never_panics.
- An entry with inputs [] gives no check of its own. Its closure can still be used as the second function of a pair (adapter 60).
- A header entry is selected by the last path segment (adapter 54, 55).

## 2. Changes to make (NOT APPLIED)

| id | function | before | after | rule |
|---|---|---|---|---|
| BurntSushi/jiff#526 | std::time::Duration::try_from | result unchanged | `.map_err(\|e\| e.to_string())` | R2. jiff::Error has only `derive(Clone)` (error/mod.rs 51), Display at 358, no PartialEq in the file |
| mitsuhiko/minijinja#1040 | render_str | result unchanged | `.map_err(\|e\| e.to_string())` | R2. error.rs 40: no derive; Debug 59, Display 183, no PartialEq in the file |
| hyperium/http#785 | try_reserve | result unchanged | `.map_err(\|e\| e.to_string())` | R2. header/map.rs 253: no derive; Debug 3600, Display 3608 |
| hyperium/http#785 | checked_add | no entry | entry, inputs [] | R3. The issue calls it on `n: usize`; no value is in the text |
| hyperium/http#785 | checked_next_power_of_two | no entry | entry, inputs [] | R3. Called on the usize that `to_raw_capacity` returns; no value is in the text |
| kivikakk/comrak#972 | to_owned | no entry | entry, input `"---"` | R3 |
| uuid-rs/uuid#881 | unwrap_err | no entry | entry, the same 6 inputs | R3 |
| Hexagon/croner-rust#72 | alternative_weekdays | `build().parse(s)` with the constant `true`, input p | calls the setter, inputs [] | R4. The issue shows no argument. SEE 5.1 FIRST |
| image-rs/image#2918 | Luma | entry | removed | R3: types stay out. `Rgba` is used in the same way and has no entry |
| image-rs/image#2918 | get_pixel | `*img.get_pixel(x, y)` | returns the reference | R1. The function returns `&P` (images/buffer.rs 776) |

New lines, exact. Line numbers are of the present files.

P/BurntSushi-jiff-526.json line 7:

```
    { "name": "std::time::Duration::try_from", "closure": "|d: SignedDuration| std::time::Duration::try_from(d).map_err(|e| e.to_string())", "inputs": ["jiff::SignedDuration::new(0, -1)"] },
```

P/mitsuhiko-minijinja-1040.json line 10:

```
    { "name": "render_str", "closure": "|s: &str| Environment::new().render_str(s, context!(x => 1)).map_err(|e| e.to_string())", "inputs": ["template"] }
```

P/hyperium-http-785.json line 7 becomes three lines:

```
    { "name": "try_reserve", "closure": "|additional: usize| { let mut map = HeaderMap::new(); map.try_reserve(additional).map_err(|e| e.to_string()) }", "inputs": [] },
    { "name": "checked_add", "closure": "|(n, rhs): (usize, usize)| n.checked_add(rhs)", "inputs": [] },
    { "name": "checked_next_power_of_two", "closure": "|n: usize| n.checked_next_power_of_two()", "inputs": [] }
```

P/kivikakk-comrak-972.json line 13 becomes two lines:

```
    { "name": "Options::default", "closure": "|_: ()| Options::default()", "inputs": ["()"] },
    { "name": "to_owned", "closure": "|s: &str| s.to_owned()", "inputs": ["\"---\""] }
```

P/uuid-rs-uuid-881.json line 18 (`    }`) becomes:

```
    },
    {
      "name": "unwrap_err",
      "closure": "|s: &str| Uuid::parse_str(s).unwrap_err()",
      "inputs": [
        "\"urn:uuid:550e8400-e29b-41d4-a716-446655440000abc\"",
        "\"urn:uuid:550e8400-e29b-41d4-a716-44665544\"",
        "\"urn:uuid:550e8400-e29b-41d4-a716-446\"",
        "\"{550e8400-e29b-41d4-a716-446655440000abc}\"",
        "\"{550e8400-e29b-41d4-a716-44665544}\"",
        "\"{550e8400-e29b-41d4-a716-4466554400}\""
      ]
    }
```

P/Hexagon-croner-rust-72.json line 13 (only after 5.1):

```
    { "name": "alternative_weekdays", "closure": "|b: bool| CronParser::builder().alternative_weekdays(b)", "inputs": [] },
```

P/image-rs-image-2918.json: delete lines 22 to 26 (the `Luma` object; keep the import, the cases use it). Line 37:

```
      "closure": "|input: (_, u32, u32)| RgbaImage::get_pixel(input.0, input.1, input.2)",
```

The `_` is necessary. With `&RgbaImage` in the parameter, a closure cannot return a borrow of it. sharksforarms/deku#603 has the same form.

## 3. No change

- RoaringBitmap/roaring-rs#359, R6 CLOSED: keep `default-features = false`. The callers of `Store::with_capacity` are bitmap/ops_with_serialized.rs 142 and 247. The caller of `IntervalStore::from_vec_unchecked` is bitmap/serialization.rs 290. bitmap/mod.rs 16, 17 and 20, 21 put both modules behind feature std. No `Self::with_capacity` is in src/bitmap.
- Error types that already have PartialEq and Debug, so no `.map_err`: sqlparser ParserError (parser/mod.rs 55), DekuError (error.rs 41), uuid Error (error.rs 4), rust_decimal Error (error.rs 5), url ParseError (parser.rs 55), NegativeBinomialError (negative_binomial.rs 44).
- Croner has `.map_err` already. CronError has only Debug (errors.rs 5).
- jiff#797: Span has no PartialEq with Span (span.rs 706; 3788 is for SpanFieldwise). It stays unchanged, by R2.
- petgraph#974, `Generator`: no derive (generate.rs 20). It stays unchanged, by R2.
- palette#482, sqlparser#2642, rust-decimal#903, petgraph#974, petgraph#975, ndarray#1612, html5ever#763, rust-url#1155, deku#603, statrs#463, jiff#797: no change by R1, R3 or R4.

## 4. Names without an entry that stay out

| id | names | reason |
|---|---|---|
| jiff#797 | main, wrapping_add_span_max, wrapping_add_span_min; SignedDuration, std::time::Duration, Span, i64 | main and tests; types |
| croner#72 | MON, SUN, JAN, DEC; InvalidPattern; main; replace_alpha_weekdays, replace_alpha_months | text; enum variant; main; private by the claim of the earlier agents, not read again |
| palette#482 | Hsl, FromColor; Hsl::saturation; main | type, trait; field; main |
| roaring#359 | RoaringTreemap | type |
| sqlparser#2642 | GenericDialect; CAST, STRUCT; MatchedTrailingBracket; parse_data_type_helper; main | type; SQL; type; private by the claim of the earlier agents, not read again; main |
| http#785 | HeaderMap; n; to_raw_capacity; len; ok_or_else | type; variable; private (map.rs 3624); called on private fields whose types the issue does not give; its argument `MaxSizeReached::new` is private (map.rs 3595) |
| image#2918 | image, Rgba, Luma, main | crate, types, main |
| comrak#972 | main | main |
| minijinja#1040 | the commit hash, x, main | not functions; main |
| rust-decimal#903 | InvalidLeadingChar | enum variant |
| petgraph#974 | master, the test name | branch, test |
| petgraph#975 | max_color, the test name | variable, test |
| ndarray#1612 | main | main |
| html5ever#763 | content, charset, position, main; extract_a_character_encoding_from_a_meta_element | not functions; in `pub(crate) mod encoding` (lib.rs 25) |
| rust-url#1155 | htup, TypeError, FAILED, log, URL, catch; parse_port | text and JavaScript; private by the claim of the earlier agents, not read again |
| statrs#463, uuid#881 | main; `urn:uuid:` | main; text |

jiff#526 and deku#603 have an entry for each name.

## 5. Not finished

1. Croner: read C/Hexagon-croner-rust-72/parent/src/parser.rs lines 1 to 104, the builder attributes of `CronParser`. The setter is generated: no `fn alternative_weekdays` is in the file. If it takes `&mut self` and returns `&mut Self`, the closure of R4 returns a reference to a temporary and does not compile. If it takes `self`, apply the edit.
2. Apply the edits of section 2.
3. These derives were not read (the lookup was denied): palette Hsl and Rgb, RoaringBitmap, sqlparser Statement, the map type of dsatur_coloring, RcDom and Parser of html5ever, Url, Decimal, comrak Options, minijinja Environment, petgraph Graph. No edit depends on them.
4. Run jq on all 19 parts after the edits.

Next steps, in this order:

- `mcp__langc__run`, program /private/tmp/claude-501/s/293635483594/scratchpad/reconcile-look3.lang, entry `two` (item 3), and in the same message Read parser.rs (item 1) and the 7 parts of section 2.
- Edit the 7 parts.
- `mcp__langc__run`, program /private/tmp/claude-501/s/293635483594/scratchpad/reconcile-facts.lang, entry `valid`. Each row must have "string", and its last two numbers must be 0 (reserved texts; newlines outside `imports` and `patch`). Function counts after the edits: jiff#526 2, croner 6, http 3, image 4, comrak 3, minijinja 2, uuid 2. The others do not change.

Before the edits, `valid` gave for all 19 parts: valid JSON, a string id, 0 and 0. So R5 holds now. No line of FROZEN.sha256 or RUNNER.sha256 has `s5-headers` in it.

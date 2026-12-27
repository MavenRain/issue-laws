# Sample of the labels for the USER

For each law, decide whether a careful reader who accepts the issue would conclude that the corrected crate must satisfy it. Record `implied`, `not_implied` or `unclear`, the deciding line and a brief reason. Use `not_implied` for a contradiction or a claim with no support in the issue. Use `unclear` when the text permits competing readings.

Use the same conventions as the original sheets. Compare Rust values, expand names from the issue's `let` bindings and allow omitted path prefixes, imports or unwraps that are clear from context. A failure must return Err or None without panicking. A round trip must hold for every input.

L01 to L06 are the first six laws in hash order. The other four were selected to cover interpretation questions. The full issue texts are in the local experiment workspace under `evidence/s2/issues/NAME.txt`. Record your judgments before opening `labels/FINAL.tsv`.

| Id | Issue | Law | Text of the issue (line) |
|---|---|---|---|
| L01 | Hexagon-croner-rust-72 | `Cron::from_str("0 0 * mon *")` must return Err or None, and must not panic | "An `InvalidPattern` error, as in the other implementations." (35) |
| L02 | BurntSushi-jiff-797 | `Time::wrapping_add` and then `Time::wrapping_add` must recover every input | "adding and subtracting the same span recovers the original time" (3) |
| L03 | mitsuhiko-minijinja-1040 | `env.render_str(template, context!(x => 1))` must return `1` | "I expected MiniJinja to print `1`, with the outer `x` unchanged after the block, as Jinja does." (23) |
| L04 | servo-html5ever-763 | `parse_document(RcDom::default(), Default::default()).one(html)` must return Err or None, and must not panic | "Parsing succeeds and the meta-charset step yields no encoding" (27) |
| L05 | petgraph-petgraph-974 | `pg::generate::Generator::<Undirected>::all(3, false).count()` must return 8 | "with 3 nodes and no self-loops there should be 3 possible edges and therefore 8 graphs" (17) |
| L06 | kivikakk-comrak-972 | `markdown_to_html("---\n---\n# H\n", &options)` must return Err or None, and must not panic | "<h1>H</h1>" (47) |
| L07 | uuid-rs-uuid-881 | `Uuid::parse_str("{550e8400-e29b-41d4-a716-4466554400}").unwrap_err()` must return Err or None, and must not panic | "invalid group length in group 4: expected 12, found 10" (45) |
| L20 | sharksforarms-deku-603 | `Header::from_bytes((&data[..], 0))` must return `Header::from_bytes((&data[..], 0)).unwrap()` | "let (_, actual) = Header::from_bytes((&data[..], 0)).unwrap();" (21) |
| L23 | BurntSushi-jiff-526 | `std::time::Duration::try_from` must not panic on any input | "panics instead of returning `Err`" (3) |
| L26 | mitsuhiko-minijinja-992 | `minijinja::Environment::new().compile_expression("}} x")` must return `None` | "A syntax error such as `unexpected end of variable block`, as for `}}` alone and for the template form." (38) |

After recording your answers, compare them with the final labels. Report the number of agreements out of ten and explain each difference. The sample includes one representative of the five UUID laws and one of the two deku self-comparisons.

# The 24 test runs: counts and times

Date: 2026-12-27. Counts and times only. This file has no text of an issue or of a law. A person or agent that labels the laws must not read it before the labels are saved, because it shows the difference between the two filters.

- Runs: `s5-run.lang runs`, 24 of 24 with exit 0, no time-out. Each issue ran one time.
- Laws: `s5-run.lang laws`, exit 0, "24 issues have a result". The gate gave exit 0 for both filters on all 24 issues. For an issue with no law, exit 0 means that there was no law to check.
- The load guard (60.00) stopped the loop four times, each time before the directory of the next issue was made: before jiff-526 (66.32), croner-72 (66.15), statrs-463 (66.15) and image-2918 (77.88).
- `RESULTS.sha256` has the hashes of the outputs, written after `laws` and before any label.

| Issue | Seconds | Laws, filter A2 (the result) | Laws, filter of arm A |
|---|---|---|---|
| mitsuhiko-minijinja-1040 | 52 | 1 | 0 |
| servo-rust-url-1155 | 139 | 3 | 2 |
| petgraph-petgraph-975 | 71 | 1 | 1 |
| BurntSushi-jiff-526 | 127 | 2 | 2 |
| Hexagon-croner-rust-72 | 97 | 3 | 3 |
| statrs-dev-statrs-463 | 30 | 1 | 1 |
| BurntSushi-jiff-797 | 35 | 1 | 1 |
| mitsuhiko-minijinja-992 | 64 | 1 | 0 |
| RoaringBitmap-roaring-rs-359 | 23 | 1 | 1 |
| hyperium-http-785 | 29 | 1 | 1 |
| Ogeon-palette-482 | 52 | 2 | 2 |
| servo-html5ever-763 | 27 | 1 | 1 |
| kivikakk-comrak-972 | 27 | 1 | 1 |
| rust-ndarray-ndarray-1612 | 24 | 0 | 0 |
| petgraph-petgraph-974 | 41 | 1 | 0 |
| sharksforarms-deku-603 | 39 | 2 | 1 |
| uuid-rs-uuid-881 | 214 | 5 | 5 |
| image-rs-image-2918 | 67 | 0 | 0 |
| paupino-rust-decimal-903 | 27 | 1 | 1 |
| apache-datafusion-sqlparser-rs-2642 | 68 | 3 | 2 |
| smol-rs-fastrand-124 | 27 | 0 | 0 |
| georust-geo-1530 | 18 | 0 | 0 |
| marshallpierce-rust-base64-309 | 36 | 0 | 0 |
| RoaringBitmap-roaring-rs-390 | 25 | 3 | 3 |
| Total | | 34 | 28 |

Issues with no law: 5 with the filter A2, 8 with the filter of arm A. Which of them are correct is a part of the score, not of this file.

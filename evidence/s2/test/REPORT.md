# issue-laws: the result on the 24 test issues

Date: 2026-12-27. The arm is A3 (arm A with the corrected candidate extractor), model qwen3:4b-instruct, frozen before the first run (`FREEZE.md`).
A2 was the primary filter. Each issue ran once. Both filters scored the same outputs.

## Result

| Measure | Filter A2 (the result) | Filter of arm A |
|---|---|---|
| Laws | 34 | 28 |
| Accepted by the checker | all | all |
| Precision, blind labels | 15 of 34 (44.1 percent, 28.9 to 60.5) | 12 of 28 (42.9 percent, 26.5 to 60.9) |
| Precision, matching rule (match + allowed) | 13 of 34 (38.2 percent, 23.9 to 55.0) | 11 of 28 (39.3 percent, 23.6 to 57.6) |
| Recall of the 35 expected laws | 7 of 35 (20.0 percent, 10.0 to 35.9) | 5 of 35 (14.3 percent, 6.3 to 29.4) |
| No law on the 4 issues without a checkable law | 3 of 4 | 3 of 4 |
| No law on the 20 other issues (a wrong empty result) | 2 of 20 | 5 of 20 |
| Useful, 18 issues | 7 of 29 (24.1 percent, 12.2 to 42.1) | 6 of 24 (25.0 percent, 12.0 to 44.9) |
| Issues with one or more useful laws | 4 of 18 | 3 of 18 |

The ranges are 95 percent Wilson intervals for each rate. They assume independent trials. Several laws come from the same issue, so the intervals may understate uncertainty. They describe individual rates. Comparing their overlap cannot tell us whether the filters differ.

The [per-issue counts](match/RECALL.tsv) cover all 24 issues. [The label table](labels/FINAL.tsv) records the filter membership, model lines and both judgments for each law.
On the 6 development issues the matching rule gave 6 of 13 (precision) and 6 of 12 (recall) with filter A2. Those numbers were tuned on these issues. Recall on the test issues is much lower.

## Precision

- Two agents used the same model and prompt. They agreed on all 34 labels, so each agent and the final table give the same precision. There were no unclear labels, so treating unclear labels as incorrect leaves both rates unchanged. The labels were saved and hashed before comparison with the expected laws. The agents could see the aggregate counts, as described below.
- The 15 implied laws come from seven issues. Two issues account for eight of those laws, five from uuid-881 and three from croner-72.
- Five uuid-881 laws say that `parse_str(..).unwrap_err()` must return Err or None. The agents treated the unwrap as incidental and judged the underlying parse. On a literal reading, the expression returns the error value. Reclassifying those five laws gives 10 of 34 (16.8 to 46.2) and 7 of 28 (12.7 to 43.4).
- L20 and L34 from deku-603 compare a call with its own `unwrap()`. Reclassifying those two as well gives 8 of 34 (12.4 to 40.0) and 6 of 28 (10.2 to 39.5). Both sensitivity checks leave the saved labels intact.
- Blind labels and the matching rule differ on four laws. For L03 the agents read `1` as printed output, while the strict match distinguishes the integer from the Rust string `"1"`. L20 and L34 lack the expected value. L26 matches by point 2 of the rule because `None` counts as failure, but the agents read the issue as requiring an Err.

## Check by the USER

On 2026-12-27 the USER judged the 10 laws of [the sample](USER-SAMPLE.md) before the final labels were shown. The answers are in [labels/USER.tsv](labels/USER.tsv).

**7 of the 10 blind answers are the same as in `labels/FINAL.tsv`**: L01, L02, L03, L05, L06, L23 and L26. The three differences:

| Id | Issue | USER, blind | Final label | Reason that the USER gave after the comparison |
|---|---|---|---|---|
| L04 | html5ever-763 | implied | not_implied | A slip. The corrected answer is not_implied. |
| L07 | uuid-881 | not_implied | implied | A slip. The corrected answer is implied. |
| L20 | deku-603 | not_implied | implied | The law compares the call with itself. It does not say what the issue expects, that the decoded value is equal to `reference`. |

- With the two corrections, 9 of 10 are the same. The USER made them after seeing the final label and its reason, so they are not independent. The blind result is 7 of 10.
- L20 is the one difference that stays. L34 has the same form, but the USER did not judge it. If both change to not_implied, the precision is 13 of 34 (23.9 to 55.0) with filter A2 and 11 of 28 (23.6 to 57.6) with the filter of arm A.
- `labels/FINAL.tsv` and the numbers in "Result" are not changed.
- Limits: the USER answered in a question dialog of the session. Claude selected the lines of each issue for it, and had read this report before. The dialog repeated the rule about omitted unwraps for L07 and L20. The USER gave no deciding lines. Four of the 10 laws were selected and not drawn at random, so 7 of 10 is not an estimate for all 34 labels.

## Recall

| Issue | Expected | Found, A2 | Found, arm A | Laws, A2 | Laws, arm A |
|---|---|---|---|---|---|
| croner-72 | 3 | 3 | 3 | 3 | 3 |
| rust-decimal-903 | 1 | 1 | 1 | 1 | 1 |
| jiff-526 | 1 | 1 | 1 | 2 | 2 |
| petgraph-974 | 1 | 1 | 0 | 1 | 0 |
| minijinja-992 | 3 | 1 | 0 | 1 | 0 |
| uuid-881 | 6 | 0 | 0 | 5 | 5 |
| the 14 other issues with an expected law | 20 | 0 | 0 | 18 | 14 |

All 6 expected laws of uuid-881 are about the text of the error. The model gave only the weaker `fails` form, which counts as allowed.
Two agents applied the matching rule independently, and all marks are the same. The table for each law is `match/MATCH.tsv`.

## Abstention

- No law, correct: base64-309, fastrand-124, geo-1530.
- Laws where there is nothing to check: roaring-390 (a report about speed) gave 3 `same_as` laws with both filters.
- No law, wrong: ndarray-1612 and image-2918 with both filters; petgraph-974, minijinja-992 and minijinja-1040 with the filter of arm A only.

## Errors by kind

By the matching rule, laws that are wrong or extra:

| Kind | A2 | Arm A |
|---|---|---|
| a part of the call or of the value is lost | 8 | 6 |
| nothing in the issue leads to the law | 6 | 6 |
| reversed: a failure where the issue expects success | 4 | 4 |
| not a call (a signature or a condition) | 2 | 1 |
| the faulty output taken as the expected one | 1 | 0 |
| total | 21 | 17 |

Duplicates: 0. Line errors: 10 of the 13 laws that are a match or allowed (A2), 8 of 11 (arm A). For these laws, the line that the model gave is not the line of the expected entry.

## Useful

A law is useful if it fails on the parent revision and passes on the fix. It is measured on 18 issues.

| Outcome | Parent | Fix | A2 | Arm A |
|---|---|---|---|---|
| useful | fails | passes | 7 | 6 |
| true, but does not detect the fault | passes | passes | 2 | 2 |
| wrong, or the fix did not adopt it | fails | fails | 1 | 1 |
| not evaluable | | | 19 | 15 |
| total | | | 29 | 24 |

- The useful laws: croner-72 (3), jiff-526 (2), rust-decimal-903 (1), petgraph-974 (1, only with filter A2).
- True, but no detection: `never_panics` for `url::Url::parse` (rust-url-1155) and for `Parser::parse_sql` (sqlparser-2642). Wrong: the round trip of jiff-797.
- 19 of the 29 laws are not evaluable, so the rate is also a measure of the adapter. The cause was not examined for each law. The five uuid-881 laws are in this group, and also the two deku-603 laws.
- All seven useful laws were labelled implied. The other three evaluable laws were labelled not implied. The eight remaining implied laws could not be evaluated. These measures answer different questions. A law can pass on both revisions even when the issue says nothing about it.
- On the development issues, 6 of 13 laws were useful with filter A2 and 4 of 11 with the filter of arm A.
- No run counted as 0 laws because of a time-out or a missing list of claims. By the decision of the USER, such a run does not lower the rate; here there is no such case.
- 5 laws are not in this measure: statrs-463 (1), minijinja-992 (1) and roaring-390 (3). With the filter of arm A: 4 laws (1, 0 and 3).
- The tables and records are in `useful/`.

The control uses the expected laws in place of the laws of the model. In 11 of the 18 issues, one or more expected laws are useful; in total 17 of the 30 expected laws of these issues. So the measure can see the fault in these 11 issues. In the other 7 issues, no expected law is useful:

- petgraph-975, roaring-359, http-785, html5ever-763 and deku-603 had no evaluable control. One deku program failed to compile. The remaining control programs for those issues ran and returned exit 2 with zero checks.
- palette-482: the first form fails also on the fix, because the last digit of a float is different (1.0 and 0.99999994). The second form is not evaluable.
- All six uuid-881 controls still fail on the fix. For example, the first URN case reports `invalid length: found 48` where the issue specifies a group length error. The other five cases have different messages in the [individual records](useful/).

No crate was missing for the offline build. The rule and the tests of "useful" were not changed after the runs.

## Run time

18 to 214 s for each issue, median 37.5 s, 1359 s in total, no time-out. The load limit was changed from 10.00 to 60.00 before the first run, so the times are not comparable with the times of A3 and B on the development issues. The guard stopped the loop four times between two issues (`COUNTS.md`).

## Deviations and limits

- Blinding. The memory index of the USER is loaded into each agent, and one line of it had "34 laws A2, 28 arm A". So the labelers could see the two totals, but not which filter kept a law. `LABEL-RULES.md` says that they do not see such a count. The transcripts show no file outside the packet, no search and no command.
- The same model family (Claude) wrote the extractor, the expected laws and the labels. The only human judgments are those of the USER on the [10-law sample](USER-SAMPLE.md), see "Check by the USER". The other 24 labels have no human check.
- The author of the extractor saw quotes from bytesize-212 before the design.
- The model can give only one of the first 40 lines with text as the line of a law. palette-482 (8 lines), uuid-881 (9) and image-2918 (10) have lines after that limit. image-2918 also has a candidate list with exactly 40 entries, and it gave no law.
- "Useful" is not measured for minijinja-992 (the selection has the commits of a different repository) and statrs-463 (the recorded parent is already the correction). Both count for precision and recall.
- A `same_as` law cannot be tested on some entries of jiff-797, comrak-972, minijinja-1040, petgraph-975 and html5ever-763, because the type of the crate has no PartialEq or no Debug. http-785 has no input in its header, and croner-72 has no input for `alternative_weekdays`.
- `fails` does not tell Err from None. Speed, async order, user interfaces, build failures and side effects are out of scope.
- The two filters share 28 laws. A2 alone retained L03, L05, L13, L20, L26 and L33. Of these six, the blind labels count L03, L05 and L20 as implied. L05 and L26 account for the two additional expected laws found. Only L05 detected a fix. L26 was outside the usefulness study, and the other four could not be evaluated. This comparison describes a single run on 24 issues. It does not establish which filter will perform better on new issues.

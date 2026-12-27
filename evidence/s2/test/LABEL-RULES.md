# Rules for the precision labels of the 24 test issues

Date: 2026-12-27. Fixed before a label was given, and before a law was compared with an expected law. Do not change this file after the first label.

## The sheets

- Input: `a2.claims` and `a.claims` of the 24 issues in `out/s5-test`. Two claims with the same issue, kind and content are one law, also when the model gave different lines.
- `s5-label.lang sheets` gives each law an id in the order of a SHA-256 of the issue and the law. That is the shuffle. Sheet 2 has the opposite order.
- A labeler sees the id, the issue, the law and the text of the issue. A labeler does not see the filter, the line that the model gave, the expected laws, the fix, a result of "useful" or a count of the laws for each filter.

## The labels

- `implied`: a careful reader who accepts the issue concludes from its text that the corrected crate must satisfy the law.
- `not_implied`: the text contradicts the law (`contradicted`), or nothing in the text leads to it (`not_stated`).
- `unclear`: the text does not decide it.
- Each label has the line and the text that decides it, and one sentence with the reason.

## Two labels and a third one

- Two agents label all laws independently, each with its own sheet.
- For each law with two different labels, a third agent labels it. It does not see the first two labels. The final label is the label that two of the three gave. If all three are different, the final label is `unclear`.
- The report gives the number of equal labels, each difference, and the precision with the labels of agent 1, of agent 2 and with the final labels.

## The numbers

- Main result: precision of the filter A2 = implied / (implied + not implied), final labels. `unclear` is not in it (rule 6 of `expected/s2-README.md`). The report also gives the number of unclear laws, and the precision with each unclear law as not implied.
- Second number: the same for the filter of arm A.
- For the comparison with the development numbers (6 of 13 and 4 of 11), the report also gives the marks by the matching rule of `expected/s2-README.md`. That is a different measure: there, a law that is implied but not expected and not allowed is extra.
- Intervals: Wilson, 95 percent. Laws of the same issue are not independent, so the real interval is wider. The report says so, and gives the counts for each issue.

## Limits

- All three labelers are the same model family as the author of the extractor and of the expected laws. The USER checks a sample.

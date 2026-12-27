export const meta = {
  name: "s5-bad-run",
  description: "Counts a bad model run as 0 laws in the useful entry, with tests, before the 24 runs of issue-laws S5",
  phases: [
    { title: "Build", detail: "one builder in each round, at most 3 rounds" },
    {
      title: "Check",
      detail: "two checkers with different lenses, after each round that the builder calls done",
    },
  ],
};
const wfRun = { cap: 9, agents: 0, dead: [], dropped: [] };
const wfTake = (label, n) => {
  const free = wfRun.agents + n <= wfRun.cap;
  if (free) wfRun.agents += n;
  else {
    wfRun.dropped = [...wfRun.dropped, label];
    log("agent cap of " + wfRun.cap + " reached, not started: " + label);
  }
  return free;
};
const wfSettle = (p) => p.then((r) => ({ reply: r ?? null, error: null }), (e) => ({ reply: null, error: String(e?.message || e || "no message") }));
const wfStart = async (label, call) => {
  if (!wfTake(label, 1)) return { reply: null, error: "over the agent cap" };
  const got = await wfSettle(call());
  if (got.error !== null) log("agent " + label + " failed: " + got.error);
  if (got.reply === null) wfRun.dead = [...wfRun.dead, got.error === null ? label : label + ": " + got.error];
  return got;
};
const wfAsk = async (label, call) => (await wfStart(label, call)).reply;
const wfKind = (x) => (x == null ? "null" : Array.isArray(x) ? "a list" : typeof x === "object" ? "an object" : typeof x === "string" ? "text" : typeof x === "number" ? "a number" : "true or false");
const wfNeed = { string: "text", integer: "a whole number", number: "a number", boolean: "true or false", null: "null", array: "a list", object: "an object" };
const wfFits = (type, x) => (type === "integer" ? Number.isInteger(x) : wfKind(x) === wfNeed[type]);
const wfFirst = (texts) => texts.find((t) => t !== "") ?? "";
const wfFault = (s, x, at) => {
  if (s.anyOf) return s.anyOf.some((a) => wfFault(a, x, at) === "") ? "" : wfFault(s.anyOf[0], x, at);
  if (x === undefined) return at + " is missing";
  if (s.type && !wfFits(s.type, x)) return at + " is " + wfKind(x) + ", but " + wfNeed[s.type] + " is necessary";
  if (s.enum && !s.enum.includes(x)) return at + " is " + JSON.stringify(x) + "; use one of " + s.enum.join(", ");
  if (s.type === "array" && x.length > (s.maxItems ?? Infinity)) return at + " has " + x.length + " items, but at most " + s.maxItems + " are permitted";
  if (s.type === "array") return wfFirst(x.map((e, i) => wfFault(s.items ?? {}, e, at + "[" + i + "]")));
  if (s.type !== "object") return "";
  const props = s.properties ?? {};
  const more = Object.keys(x).filter((k) => !Object.hasOwn(props, k));
  if (s.additionalProperties === false && more.length > 0) return at + "." + more[0] + " is not known; the fields are " + (Object.keys(props).join(", ") || "none");
  const own = (k) => (Object.hasOwn(x, k) ? x[k] : undefined);
  const known = Object.keys(props).map((k) => (own(k) == null && !(s.required ?? []).includes(k) ? "" : wfFault(props[k], own(k), at + "." + k)));
  const others = typeof s.additionalProperties === "object" ? more.map((k) => wfFault(s.additionalProperties, x[k], at + "." + k)) : [];
  return wfFirst([...known, ...others]);
};
const wfArgs = (schema, given) => {
  const all = given ?? {};
  if (wfKind(all) !== "an object") throw new Error("args is " + wfKind(all) + ", but an object is necessary");
  const { wfCap, ...input } = all;
  if (wfCap !== undefined && !(Number.isInteger(wfCap) && wfCap >= 1 && wfCap <= 56)) throw new Error("args.wfCap must be 1 to 56");
  wfRun.cap = Math.min(wfRun.cap, wfCap ?? wfRun.cap);
  const fault = wfFault(schema, input, "args");
  if (fault !== "") throw new Error(fault);
  return { ...Object.fromEntries(Object.keys(schema.properties ?? {}).map((k) => [k, null])), ...input };
};
const argsSchema = { type: "object", properties: {}, additionalProperties: false };
const builtSchema = {
  type: "object",
  properties: {
    status: { type: "string", enum: ["CONTINUE", "DONE", "BLOCKED"] },
    note: { type: "string", description: "at most 150 words" },
  },
  required: ["status", "note"],
  additionalProperties: false,
};
const firstSchema = {
  type: "object",
  properties: {
    verdict: { type: "string", enum: ["PASS", "FAULTS", "INCOMPLETE"] },
    faults: { type: "array", items: { type: "string" }, maxItems: 7 },
    looked: { type: "string", description: "what was run and read, at most 80 words" },
  },
  required: ["verdict", "faults", "looked"],
  additionalProperties: false,
};
const bad$run$buildPrompt = (slots) => [
  "Do four small steps in the entry that measures \"useful\" for the test issues of S5, BEFORE the 24 model runs start. W = /Users/oobi/Documents/issue-laws-work.",
  "Round " + slots.round + " of 3. The agent before you returned: " + slots.last,
  "Checker \"number\" (null = not run yet): " + slots.number,
  "Checker \"tests\" (null = not run yet): " + slots.tests,
  "If a checker gave faults, repair the ones that are real, and say in the note why another one is not real.",
  "",
  "READ, by windows and with mcp__langc__run scripts for searches: W/HANDOFF-S5-USEFUL-CLAUDE7-1226.md (45 lines); W/s5-useful.lang lines 77 to 131 (`withClaims` is line 85); W/s5-useful-rules.lang lines 86 to 118; W/s5-useful-test.lang (what the tests do with `withClaims` and `withOthers`); `scoredAnswer`, `RunText` and `ScoringAnswer` in W/s4-ab-d-rules.lang; in W/s5-run.lang and W/s5-run-rules.lang, what the entry `runs` saves in run.txt and model.json for each way that a run can end, and what the entry `laws` does with such a run. If W/flows/s5-useful/HANDOFF-badrun.md exists, read it first: it replaces most of this.",
  "",
  "STEP 1. BAD RUNS (decision of the USER, 2026-12-27). Now `withClaims` refuses the count of ALL issues when one run ended with a time-out or has no claims array. The new rule:",
  "B1. A run that ended with a time-out, and a run that ended normally and whose saved output has no claims array (this includes a JSON text that is cut or cannot be read), counts as 0 laws for both filters. This is the same for the 18 measured issues and for the 6 others.",
  "B2. The text of `sum` (printed and in RATE.txt) gives the number of such runs, also when it is 0, and names each one with its reason: a time-out, or no list of claims. When the number is not 0 it also says that such a run does not lower the rate. A run with an empty claims array is a normal run with 0 laws and is not in this list.",
  "B3. Every other refusal stays as it is: no run directory, no run.txt, a file that cannot be read, an account that is not exact, a wrong hash, a missing source. A run that failed for a different cause (another exit code, a signal, a program that did not start, a full output cap) is NOT in the decision of the USER: it stays a refusal, with a text that names the issue and the cause. Look at what run.txt can really say. In the note, give each possible text and its group. If a text cannot be put in a group with certainty, it refuses.",
  "B4. The entry `laws` writes the empty table for a bad run and starts no build for it, so that `sum` still sees the difference between \"measured, 0 laws\" and \"not measured yet\". It prints the name and the reason.",
  "B5. The class of a run is a sum type with its reason (not a Bool and not a bare Text), made by one pure function in s5-useful-rules.lang from the texts of run.txt and model.json. LAW FIRST: write the law with all the cases of B1 and B3 and the normal run, check it and see the refusal, then write the function. Use the existing `scoredAnswer` for the normal case; do not write a second reader of the output.",
  "Then tests in s5-useful-test.lang, at a made-up site: a time-out, no claims array, a cut JSON text, an empty claims array, a different failure (must refuse), and the text of `sum` with one bad run among good ones (the rate of the good ones does not change, the bad one is named).",
  "",
  "STEP 2. Add to `lawTableHolds` the case \"two equal makers, one line\": it must be false. Then `repair-mutate` must kill the edit `intEq` to `intLe` on the two lengths in `tableHolds`. The copy method is in W/flows/s5-useful/tools/mutate-useful.lang and it needs an unused path outside W. Run it for `tableHolds` and for each new or changed pure function of step 1 that has a law, and add those new functions to its list `targets`. Exit 2 is not a pass: read `status` and say what it says.",
  "",
  "STEP 3. A made-up test with TWO control laws for ONE issue. The development control has one law for each issue only. Both laws must be built and written: two different binary names, two lines in the control table, two result files, neither one written over. Use a development issue that is already built (ron-rs-ron-599 is the fast one), a made-up expected file and a scratch directory for the tables. Do not leave a changed or extra file in W/crates that a later run could take for a real one: use the names that the code gives, and say in the note what stays there.",
  "",
  "STEP 4. In W/flows/s5-useful/tools/finish-round7.lang the function `tail` gives an empty text when the output is longer than the limit, probably because the third argument of `bytesSlice` is an end and not a length. Find out from /Users/oobi/Documents/errand-lang (documents or a one-line program), correct it, and show it with a small law or a run. Add your new test entries to `steps` if `devAll`, `record.lang checks` and the others do not start them. DO NOT start finish-round7.lang itself: the main session does that. If W/flows/s5-useful/tools/record.lang compares or saves the text of RATE.txt, make sure that the new line of B2 does not make that comparison wrong, and do not make the comparison weaker.",
  "",
  "LIMITS.",
  "- If W/out/s5-test exists, the model runs have started: change nothing, start no build and no test, and return BLOCKED.",
  "- You must not see, print or open: a fix source or fix archive of a test issue, W/expected/s2-expected.json, an output of the model for a test issue. The tests use made-up data or the six development issues.",
  "- Change only: W/s5-useful-rules.lang, W/s5-useful.lang, W/s5-useful-test.lang, files in W/flows/s5-useful/tools/, and W/flows/s5-useful/HANDOFF-badrun.md. Not W/headers/, W/evidence/, s3-*.lang, s4-*.lang, s5-run*.lang or any file named in evidence/s2/test/FROZEN.sha256 or RUNNER.sha256. After your last change run `s5-run.lang` entry `check`: it must give exit 0.",
  "- Laws first, precise types, no weaker law to get a pass. `langc fmt --check` must pass for a file if it passed before your change.",
  "- langc only with mcp__langc__check and mcp__langc__run (at most 600 s for each call; use separate entries for longer work). At most one Bash call in all; put a sequence of commands in one Errand script in your scratch directory. No pipes, `;`, `&&` or `||`.",
  "- At least 31 GiB must be free before a build. Do not stop a process that you did not start. Other sessions use this computer.",
  "- No commit, no push, no `git add`. The staged text is the state before this work, so `git -C W diff` shows your change only.",
  "- A hook stops you after about 18 messages with tool calls. Put calls together in one message. After about 14 messages write W/flows/s5-useful/HANDOFF-badrun.md (what is done, what is left, the path of each saved output) and return CONTINUE.",
  "- (7 findings max, 56 agents max)",
  "",
  "Return DONE only when steps 1 to 4 are complete and all tests that you ran pass. Before DONE, write HANDOFF-badrun.md with: the group of each text of run.txt, the test counts, the mutation results, and the exact mcp__langc__run calls (program, entry, arguments) that a checker needs.",
].join("\n");
const bad$run$checkPrompt = (slots) => [
  "Try to show that a change is wrong. W = /Users/oobi/Documents/issue-laws-work. The change is in the entry that measures \"useful\" for 18 test issues, and it must be right BEFORE the 24 model runs start, because after that nobody can change the rule.",
  "What the builder says (a claim, not a fact): " + slots.note,
  "",
  "The change is exactly what `git -C W diff` shows for s5-useful-rules.lang, s5-useful.lang, s5-useful-test.lang and flows/s5-useful/tools/ (the staged text is the state before). The specification is STEP 1 to STEP 4 with B1 to B5 in W/flows/s5-useful/bad-run-build.txt. W/flows/s5-useful/HANDOFF-badrun.md has the calls to run the tests.",
  "",
  "YOUR LENS: " + slots.lens,
  "",
  "LIMITS.",
  "- Read-only in W. Your own made-up sites, copies and programs go in your scratch directory, never in W. If W/out/s5-test exists, start nothing and return INCOMPLETE.",
  "- You must not see, print or open: a fix source or fix archive of a test issue, W/expected/s2-expected.json, an output of the model for a test issue.",
  "- langc only with mcp__langc__check and mcp__langc__run. At most one Bash call in all; put a sequence of commands in one Errand script. No pipes, `;`, `&&` or `||`. No commit, no `git add`.",
  "- A hook stops you after about 18 messages with tool calls. Put calls together in one message, do the most important check first, and give your answer after about 14 messages.",
  "- (7 findings max, 56 agents max)",
  "",
  "A fault needs a concrete input and the wrong result that comes out, with the file and line. Something that you did not run or read is not a fault: put it in `looked`. PASS = you did the checks of your lens and found no fault. INCOMPLETE = an important check of your lens was not done: say which one.",
].join("\n");
const wfInput = wfArgs(argsSchema, args);
let last = null;
let number = null;
let tests = null;
for (let round = 1; round <= 3; round += 1) {
  const built = await wfAsk("build:" + round, async () => agent(bad$run$buildPrompt({
    round: round ?? null,
    last: JSON.stringify(last ?? null),
    number: JSON.stringify(number ?? null),
    tests: JSON.stringify(tests ?? null),
  }), {
    label: "build:" + round,
    phase: "Build",
    agentType: "wf-builder",
    model: "opus",
    effort: "xhigh",
    schema: builtSchema,
  }));
  if (built == null) {
    return {
      error: "round " + round + ": no reply from the builder",
      last: last ?? null,
      number: number ?? null,
      tests: tests ?? null,
    };
  }
  last = built;
  log("round " + round + ": " + built.status + ": " + built.note);
  if (built.status === "BLOCKED") {
    break;
  }
  if (built.status === "DONE") {
    number = null;
    tests = null;
    const first = await wfAsk("number:" + round, async () => agent(bad$run$checkPrompt({
      note: built.note ?? null,
      lens: "A WRONG NUMBER OR A SILENT LOSS. Go through B1 to B5 one by one. Read in W/s5-run.lang and W/s5-run-rules.lang what the entry `runs` really saves for each way that a run can end (normal, time-out, other exit code, signal, not started, output cap), and make a site with each of these exact texts. Can a good run with laws be put in the class of bad runs, so that its laws are lost in silence? Can a failure that is not in the decision of the USER count as 0 laws? Can a bad run be missing from the text of `sum`, or be named with the wrong reason, or change the rate of the others? Does `sum` still refuse when the table of a bad run was never written, and when a table has lines but the run is bad? Are the 6 issues that are not measured treated by the same rule? Is the result for the six development issues the same as before the change (claims for each filter, the text of the rates)? Do the other refusals of R1 to R9 still come first, as before?",
    }), {
      label: "number:" + round,
      phase: "Check",
      agentType: "wf-verifier",
      model: "opus",
      effort: "xhigh",
      schema: firstSchema,
    }));
    if (first == null) {
      return {
        error: "round " + round + ": the first checker gave no reply",
        last: last ?? null,
        number: number ?? null,
        tests: tests ?? null,
      };
    }
    number = first;
    const second = await wfAsk("tests:" + round, async () => agent(bad$run$checkPrompt({
      note: built.note ?? null,
      lens: "TESTS THAT CAN FAIL, AND NOTHING ELSE CHANGED. Run the new tests yourself. In a scratch copy, break each new rule one at a time (a time-out refuses again, a different failure counts as 0, the name is not in the text of `sum`, the two control laws get the same binary name) and see a test or a law go red each time. Does the law of the new pure function have every case of B1 and B3? Was a law or a comparison made weaker anywhere in the diff? Is the case with two equal makers and one line in `lawTableHolds`, and does repair-mutate now kill the edit of the two lengths? Does the test with two control laws really build two programs and read two results, and what does it leave in W/crates? Is `tail` in finish-round7.lang now right for an output that is shorter than, equal to and longer than the limit? Does `git -C W diff --name-only` have only permitted files, and does s5-run.lang entry `check` give exit 0?",
    }), {
      label: "tests:" + round,
      phase: "Check",
      agentType: "wf-verifier",
      model: "opus",
      effort: "xhigh",
      schema: firstSchema,
    }));
    if (second == null) {
      return {
        error: "round " + round + ": the second checker gave no reply",
        last: last ?? null,
        number: number ?? null,
        tests: tests ?? null,
      };
    }
    tests = second;
    log("check " + round + ": number " + first.verdict + ", tests " + second.verdict);
    if (first.verdict === "PASS") {
      if (second.verdict === "PASS") {
        break;
      }
    }
  }
}
return {
  error: null,
  last: last ?? null,
  number: number ?? null,
  tests: tests ?? null,
};
// Generated from /Users/oobi/Documents/issue-laws-work/flows/s5-useful/bad-run-flow.lang. Change that file, not this one. Checksum 5d47e5c567dc6797a72871a595bd4bce866a0e36373ff2acf68ea3887c939d6a.

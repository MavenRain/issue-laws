export const meta = {
  name: "s5-useful",
  description: "Repairs dropWords, and writes and tests the entry that measures useful on 18 test issues, before any model run",
  phases: [
    { title: "Drop", detail: "one builder and one checker, at most 3 rounds" },
    { title: "Useful", detail: "one builder in each round, at most 7 rounds" },
    {
      title: "Check",
      detail: "two checkers with different lenses, after each round that the builder calls done",
    },
  ],
};
const wfRun = { cap: 27, agents: 0, dead: [], dropped: [] };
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
    note: { type: "string", description: "at most 100 words" },
  },
  required: ["status", "note"],
  additionalProperties: false,
};
const attackSchema = {
  type: "object",
  properties: {
    verdict: { type: "string", enum: ["PASS", "FAULTS", "INCOMPLETE"] },
    faults: { type: "array", items: { type: "string" }, maxItems: 7 },
    looked: { type: "string", description: "what was run and read, at most 80 words" },
  },
  required: ["verdict", "faults", "looked"],
  additionalProperties: false,
};
const drop$buildPrompt = (slots) => [
  "Repair one function: `dropWords` in W/s5-fetch-rules.lang (line 98). W = /Users/oobi/Documents/issue-laws-work.",
  "Round " + slots.round + " of 3. The agent before you returned: " + slots.last,
  "The checker found (null = nothing yet): " + slots.faults,
  "",
  "THE FAULT. `dropWords` calls `rest` in both values of a strict `boolIf`, so the work doubles for each word: 2^k calls for the k words of one line of `tar -tvz`. A line has 9 words and one more for each space in the path. It is used by `nameInLine`, `sidesOf`, `linkVerdict` in the same file, and through `linkVerdict` by `unpack` and `unpackAt` in W/s5-fetch.lang. This was found by reading. It was never measured.",
  "",
  "THE REQUIREMENT. `dropWords xs n` gives the words of xs without the first n, in the same order. For n = 0 or less it gives all words. For n equal to the length or larger it gives no word. The work grows with the number of words, not as a power of two.",
  "",
  "DO THIS, in this sequence:",
  "1. Measure the fault in a scratch copy: lines of 15, 20 and 25 words. Write down the numbers.",
  "2. Law first. Add to s5-fetch-rules.lang, below `dropWords`, a law for a line of 40 words, and a law for the edges (n below 0, n = 0, n in the middle, n = length, n above length, no words). One compound `Path` for each law, with types as precise as the file has them. Check it and keep the refusal text (a stop at the arena limit or at the time limit is the expected refusal for 40 words). A law sits below the definition that it names.",
  "3. Then the repair. A proposal that nobody checked: `listAppend (boolIf (intLt 0 n) (names []) (names [x])) (rest (intSub n 1))`. Use a better one if you have it. `rest` must be called one time.",
  "4. Look for the same form (a fold whose result is a function, called in both values of a strict `boolIf`, `option` or `either`) in the rest of s5-fetch-rules.lang, s5-fetch.lang, s5-cargo-fetch-rules.lang and s5-cargo-fetch.lang. Repair what you find, law first. Report it if you find none.",
  "5. Run the tests: W/s5-fetch-test.lang (read its head first for the entry and its arguments), then `mcp__langc__check` on each file that imports s5-fetch-rules.lang.",
  "6. `repair-mutate` for `dropWords` with each law that covers it. An Errand file with absolute imports needs the copy method of W/flows/s5-check/tools/s7-mutate-copy.lang: read that file and use the same method. Exit 2 is not a pass. For each survivor: add the missing case to a law, or say why the edit changes nothing.",
  "7. Write W/flows/s5-useful/HANDOFF-drop.md: the measured numbers before and after, the refusal, the change, the test counts, the result of `repair-mutate`, what is not done.",
  "",
  "LIMITS.",
  "- If W/out/s5-test exists, the model runs have started: change nothing, start no build and no test, and return BLOCKED.",
  "- No download, no `fetch fix`, no `unpack`. Do not open a `fix` directory or a fix archive, W/expected/, or an output of the model.",
  "- Do not change a file that W/evidence/s2/test/FROZEN.sha256 or RUNNER.sha256 names. Look before you edit.",
  "- Do not weaken a law to get a pass. No commit, no push, no `git add`.",
  "- Another builder works at the same time on new files W/s5-useful*.lang and in W/flows/s5-useful/. Do not touch them.",
  "- You are stopped after about 12 messages with tool calls or at about 120000 tokens of context. Put calls together in one message, read by windows, and stop at a good point: write the hand-off file, return CONTINUE, and the next agent goes on.",
  "- (7 findings max, 56 agents max)",
  "",
  "Return DONE only when steps 1 to 7 are complete and all tests pass. The note names the test counts.",
].join("\n");
const drop$checkPrompt = (slots) => [
  "Try to refute this claim: \"`dropWords` in /Users/oobi/Documents/issue-laws-work/s5-fetch-rules.lang is repaired and gives the same results as before on each line that it could finish before.\"",
  "W = /Users/oobi/Documents/issue-laws-work. The builder says: " + slots.note,
  "Its record is W/flows/s5-useful/HANDOFF-drop.md. Do not trust it: test it.",
  "",
  "THE REQUIREMENT. `dropWords xs n` gives the words of xs without the first n, in the same order. For n = 0 or less it gives all words. For n equal to the length or larger it gives no word. The work grows with the number of words, not as a power of two.",
  "",
  "Look at these points:",
  "1. Compare the text with `git -C W show HEAD:s5-fetch-rules.lang` (from an Errand script). Did a law disappear or become weaker? Did anything change that has no reason?",
  "2. Run your own cases in a scratch file of your own that imports W/s5-fetch-rules.lang: 40, 200 and 1000 words, the edges of n, and lines of `tar -tvz` with spaces in the path for a file, a symbolic link and a hard link. Compare old and new on short lines (copy the old definition under another name).",
  "3. `linkVerdict` guards the unpack step. Can a line now be accepted that was refused before, or the reverse?",
  "4. Are the test counts in the record true? Run W/s5-fetch-test.lang one time.",
  "5. Is the same doubling form left in s5-fetch-rules.lang, s5-fetch.lang, s5-cargo-fetch-rules.lang or s5-cargo-fetch.lang?",
  "",
  "LIMITS. Read-only in W: write only in your scratch directory. If W/out/s5-test exists, the model runs have started: start nothing and return INCOMPLETE. Do not open a `fix` directory, a fix archive, W/expected/ or an output of the model. No download. You are stopped after about 12 messages with tool calls: put calls together, and read by windows. (7 findings max, 56 agents max)",
  "",
  "PASS = you tried points 1 to 5 and found no fault. FAULTS = at least one fault that you showed with a run or with the exact text; give file, line, input, and wrong result. INCOMPLETE = you did not get through the points; name in `faults` the points that are left. Do not report style.",
].join("\n");
const useful$buildPrompt = (slots) => [
  "Write and test the entry that measures \"useful\" for the test issues of S5, BEFORE anybody sees a result of the model runs, so that the results cannot change the rule. W = /Users/oobi/Documents/issue-laws-work.",
  "Round " + slots.round + " of 7. The agent before you returned: " + slots.last,
  "Checker \"rule\" (null = not run yet): " + slots.rule,
  "Checker \"honest\" (null = not run yet): " + slots.honest,
  "If a checker says INCOMPLETE and has no real fault, put what it needs (exact paths, saved outputs) in the hand-off file and return DONE again.",
  "",
  "READ FIRST, by windows: W/flows/s5-useful/HANDOFF-useful.md if it exists (it replaces most of the reading); W/evidence/s2/test/FREEZE.md; W/s4-ab-rate.lang and what it imports. s4-ab-rate.lang made W/evidence/s2/arm-a3/useful/, the development measure of the SAME arm with BOTH filters, so it is the model for the new entry, more than W/s4-rate.lang. W/s5-run.lang and W/s5-run-rules.lang show where a run is saved (`testRoot`: W/out/s5-test) and what a finished run is (`run.txt` is the last file).",
  "",
  "New files: W/s5-useful-rules.lang (pure, with the laws), W/s5-useful.lang (the entries), W/s5-useful-test.lang (the tests, in Errand). Import what exists. Do not copy a function that you can import.",
  "",
  "THE RULE (fixed on 2026-12-26 before the first run; do not change it; if it cannot be done, say so and return BLOCKED):",
  "R1. Input: W/headers/s2-test.json. Its SHA-256 must be the one in W/evidence/s2/test/HEADERS.sha256, or the entry refuses. The frozen lists FROZEN.sha256 and RUNNER.sha256 must hold, with the check that s5-run.lang uses.",
  "R2. Issues: the 19 of the headers file without `statrs-dev/statrs#463`, taken out by its id. Exactly 18 must be left and the id must occur exactly one time, or the entry refuses. The reason goes in the output: the recorded parent already has the correction. (USER, 2026-12-26.)",
  "R3. Laws: the claims that the filter A2 keeps from the saved output (`filterFixed`, the result), and as a second number the claims that the filter of arm A keeps (`filterClaims`). Both from the same saved output, by the same functions as `s5-run.lang laws`. No model run.",
  "R4. Build and run only with `programOf`, `checksOfClaim` (s3-adapter.lang) and `evaluate` (s3-run.lang), without a change to them. \"Useful\" = fails on the parent and passes on the fix, by the functions that the development measure used (`onBoth`, `meaningOf`).",
  "R5. A law that cannot be evaluated (no entry, no input, no PartialEq, no compile) stays in the number of laws and is not useful, as on the development issues. Show the four groups of `tallyOf`, never only the rate.",
  "R6. The output names what is not in the 18: statrs#463 (reason above), mitsuhiko/minijinja#992 (no usable parent and fix), and the test issues with no expected law (no header). For each of these give the number of kept laws only. 18 + 1 + 1 + 4 = 24 must hold.",
  "R7. Control: the expected laws of the 18 issues go through the same path, in a table of their own, before the model laws. There is no earlier table for the test issues, and on 5 crates a `same_as` law can be impossible to build, so the control does NOT stop at \"not all useful\". It prints each control law that is not useful by issue, id and outcome. It does not change which model laws count. The entry for the model laws refuses when the control table does not exist.",
  "R8. The entry refuses, and never counts, when: a run directory is missing or has no `run.txt`; the parent or the fix source of an issue is missing; a hash is wrong. A missing source must never appear as \"fails\" or \"not evaluable\".",
  "R9. It writes only in W/evidence/s2/test/useful/, and it does not replace a table that exists.",
  "R10. An entry `dry` checks all inputs and prints only counts and names of issues: no law, no claim text, no expected answer.",
  "",
  "DO THIS in parts. One part in each round is good:",
  "a. The hand-off file with the design: which function of which file gives each step of R1 to R10.",
  "b. Laws first: write each law, check it, see the refusal, then the implementation. Precise types (a type for an issue id, a filter, a group, a count), not bare Text and Nat where the language can declare better.",
  "c. The entries, then the tests: a made-up site in a scratch directory for each refusal of R1, R2, R8, R9, and for the R6 sum.",
  "d. THE POSITIVE CONTROL. The same code, with the development inputs as parameters (W/headers/s2-dev.json, the 6 development issues, W/out/s4-a3, output in a scratch directory), must give the saved result: 13 laws with 6 useful for filter A2, 11 laws with 4 useful for the filter of arm A, and the same outcome for each law as W/evidence/s2/arm-a3/useful/. That is 6 issues that everybody already saw, so nothing is given away. It builds small Rust programs offline in the harness that exists. Start it in the background, one crate at a time, and read the saved result. Before it: at least 31 GiB free. If a full run does not fit in your round, do ron-rs-ron-599 and georust-wkt-169 first and leave the rest to the next agent.",
  "e. `repair-mutate` for each new guard or limit that a named law covers. The copy method for absolute imports is in W/flows/s5-check/tools/s7-mutate-copy.lang. Exit 2 is not a pass.",
  "",
  "LIMITS.",
  "- If W/out/s5-test exists, the model runs have started: change nothing, start no build and no test, and return BLOCKED.",
  "- For the test issues you must not see, print or open: a fix source or fix archive, W/expected/s2-expected.json, an output of the model. The code reads them later. Your tests use made-up data or the development issues.",
  "- No download, no `fetch fix`, no `unpack`. The fix sources of the test issues are not there yet, so the real entry must refuse now (R8). That refusal is one of your tests.",
  "- Do not change W/headers/s2-test.json, a file named in FROZEN.sha256 or RUNNER.sha256, s3-*.lang, s4-*.lang or W/evidence/ (the entry itself writes there only later). After your last change run `s5-run.lang` entry `check`: it must give exit 0.",
  "- Another builder works at the same time on W/s5-fetch-rules.lang, s5-fetch.lang and s5-cargo-fetch*.lang. Do not touch them.",
  "- Do not print the environment. No commit, no push, no `git add`.",
  "- You are stopped after about 12 messages with tool calls or at about 120000 tokens of context. Put calls together in one message, read by windows, and stop at a good point: write W/flows/s5-useful/HANDOFF-useful.md (state, numbers with the path of each saved output, what is left), return CONTINUE, and the next agent goes on.",
  "- (7 findings max, 56 agents max)",
  "",
  "Return DONE only when a to e are complete, all tests pass and the full positive control gave the saved result. The note gives the test counts and the two rates of the positive control.",
].join("\n");
const useful$checkPrompt = (slots) => [
  "Attack a new measuring script before it is used one time on results that nobody has seen. W = /Users/oobi/Documents/issue-laws-work. Files: W/s5-useful-rules.lang, W/s5-useful.lang, W/s5-useful-test.lang. The builder says: " + slots.note,
  "Its record is W/flows/s5-useful/HANDOFF-useful.md. Do not trust it. The requirement is the part \"THE RULE\" (R1 to R10) of W/flows/s5-useful/useful-build.txt: read that part first.",
  "",
  "YOUR LENS: " + slots.lens,
  "",
  "LIMITS. Read-only in W: write only in your scratch directory. If W/out/s5-test exists, the model runs have started: start nothing and return INCOMPLETE. For the test issues do not open or print a fix source or fix archive, W/expected/s2-expected.json, or an output of the model. The 6 development issues are open to you. No download, no change of a file in W, no commit. You are stopped after about 12 messages with tool calls or at about 120000 tokens of context: put calls together, read by windows, start with the most dangerous point. (7 findings max, 56 agents max)",
  "",
  "PASS = you went through the lens and found no fault. FAULTS = at least one fault that you showed with a run or with the exact text; give file, line, input, and the wrong result. INCOMPLETE = you did not get through the lens; name in `faults` what is left. Do not report style, and do not propose a different rule.",
].join("\n");
const wfInput = wfArgs(argsSchema, args);
const [drop, useful] = await parallel([
  async () => {
    let last = null;
    let faults = null;
    for (let round = 1; round <= 3; round += 1) {
      const built = await wfAsk("drop:build:" + round, async () => agent(drop$buildPrompt({
        round: round ?? null,
        last: JSON.stringify(last ?? null),
        faults: JSON.stringify(faults ?? null),
      }), {
        label: "drop:build:" + round,
        phase: "Drop",
        agentType: "wf-builder",
        model: "opus",
        effort: "xhigh",
        schema: builtSchema,
      }));
      if (built == null) {
        return {
          error: "drop round " + round + ": no reply",
          last: last ?? null,
          faults: faults ?? null,
        };
      }
      last = built;
      faults = null;
      log("drop round " + round + ": " + built.status + ": " + built.note);
      if (built.status === "BLOCKED") {
        break;
      }
      if (built.status === "DONE") {
        const attack = await wfAsk("drop:check:" + round, async () => agent(drop$checkPrompt({ note: built.note ?? null }), {
          label: "drop:check:" + round,
          phase: "Drop",
          agentType: "wf-verifier",
          model: "opus",
          effort: "xhigh",
          schema: attackSchema,
        }));
        if (attack == null) {
          return {
            error: "drop round " + round + ": the checker gave no reply",
            last: last ?? null,
            faults: faults ?? null,
          };
        }
        faults = attack;
        log("drop check " + round + ": " + attack.verdict);
        if (attack.verdict === "PASS") {
          break;
        }
      }
    }
    return { error: null, last: last ?? null, faults: faults ?? null };
  },
  async () => {
    let last = null;
    let rule = null;
    let honest = null;
    for (let round = 1; round <= 7; round += 1) {
      const built = await wfAsk("useful:build:" + round, async () => agent(useful$buildPrompt({
        round: round ?? null,
        last: JSON.stringify(last ?? null),
        rule: JSON.stringify(rule ?? null),
        honest: JSON.stringify(honest ?? null),
      }), {
        label: "useful:build:" + round,
        phase: "Useful",
        agentType: "wf-builder",
        model: "opus",
        effort: "xhigh",
        schema: builtSchema,
      }));
      if (built == null) {
        return {
          error: "useful round " + round + ": no reply",
          last: last ?? null,
          rule: rule ?? null,
          honest: honest ?? null,
        };
      }
      last = built;
      log("useful round " + round + ": " + built.status + ": " + built.note);
      if (built.status === "BLOCKED") {
        break;
      }
      if (built.status === "DONE") {
        rule = null;
        honest = null;
        const first = await wfAsk("useful:rule:" + round, async () => agent(useful$checkPrompt({
          note: built.note ?? null,
          lens: "THE RULE AND THE SAME MEASURE. Go through R1 to R10 one by one and show for each the line that does it. Is the measure the same as the one that gave W/evidence/s2/arm-a3/useful/ (s4-ab-rate.lang): the same claims for each filter, the same programs, the same meaning of useful, the same denominator? Compare the saved output of the positive control with the arm-a3 tables law by law yourself, and run one development issue again. Does the code for the 18 test issues go through the same functions as the positive control, or through a branch that no test reached? Does the entry take the claims by the same functions as s5-run.lang laws? Can any output before the runs show an expected law or a fix?",
        }), {
          label: "useful:rule:" + round,
          phase: "Check",
          agentType: "wf-verifier",
          model: "opus",
          effort: "xhigh",
          schema: attackSchema,
        }));
        if (first == null) {
          return {
            error: "useful round " + round + ": the first checker gave no reply",
            last: last ?? null,
            rule: rule ?? null,
            honest: honest ?? null,
          };
        }
        rule = first;
        const second = await wfAsk("useful:honest:" + round, async () => agent(useful$checkPrompt({
          note: built.note ?? null,
          lens: "HONEST NUMBERS. Try to get a wrong number out of it with made-up sites in your scratch directory. Can a law count as useful when a build failed, did not run, ran out of time, or the source or a file was missing? Can a missing fix source, a run without run.txt, an empty or cut model output, a wrong hash, a doubled issue, a changed id of statrs#463 or a 17th or 19th issue go through in silence? Can a law drop out of the denominator? Can two laws of one issue, or the two filters, write over the result of each other (names of the binaries, tables, harness files)? Is a stop in the middle visible, and can a second start mix old and new results? Are the tests able to fail: change one guard in a scratch copy and see a test go red. Run the real entries dry and the model entry now: they must refuse, with nothing written in W/evidence.",
        }), {
          label: "useful:honest:" + round,
          phase: "Check",
          agentType: "wf-verifier",
          model: "opus",
          effort: "xhigh",
          schema: attackSchema,
        }));
        if (second == null) {
          return {
            error: "useful round " + round + ": the second checker gave no reply",
            last: last ?? null,
            rule: rule ?? null,
            honest: honest ?? null,
          };
        }
        honest = second;
        log("useful check " + round + ": rule " + first.verdict + ", honest " + second.verdict);
        if (first.verdict === "PASS") {
          if (second.verdict === "PASS") {
            break;
          }
        }
      }
    }
    return { error: null, last: last ?? null, rule: rule ?? null, honest: honest ?? null };
  },
]);
return { drop: drop ?? null, useful: useful ?? null };
// Generated from /Users/oobi/Documents/issue-laws-work/flows/s5-useful/s5-useful-flow.lang. Change that file, not this one. Checksum 562b38b4793fdf24c8b7d1ddcf4887bcf152f7512669b45d05c00ab85ab9a234.

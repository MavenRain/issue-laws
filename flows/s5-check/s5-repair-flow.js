export const meta = {
  name: "s5-repair",
  description: "Adds two groups of tests, then repairs the memory use of the compile check for large headers",
  phases: [
    {
      title: "Build",
      detail: "one builder at a time, one small part in each round, at most 8 rounds",
    },
    {
      title: "Check",
      detail: "one reader compares the results of the old and the new definitions",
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
    status: { type: "string", enum: ["CONTINUE", "DONE"] },
    part: { type: "string", enum: ["1", "2", "3", "4"] },
    note: {
      type: "string",
      description: "what is done, what was measured, what is left, at most 80 words",
    },
  },
  required: ["status", "part", "note"],
  additionalProperties: false,
};
const checkSchema = {
  type: "object",
  properties: {
    verdict: { type: "string", enum: ["PASS", "FAULTS", "INCOMPLETE"] },
    faults: { type: "array", items: { type: "string" }, maxItems: 7 },
    looked: { type: "string", description: "the definitions compared, at most 60 words" },
  },
  required: ["verdict", "faults", "looked"],
  additionalProperties: false,
};
const repair$partPrompt = (slots) => [
  "Do ONE small part of a repair in an errand-lang script, record it, and stop. (7 findings max, 56 agents max)",
  "",
  "This is round " + slots.round + ". Reply of the round before: " + slots.last,
  "W = /Users/oobi/Documents/issue-laws-work. C = W/flows/s5-check. S = the scratchpad directory of this session.",
  "The state is in C/HANDOFF-repair.md. If it is not there, this is the first round: do part 1. Else do the first part that it does not call done.",
  "",
  "THE FAULT: W/s5-compile.lang gives `langc: RUN_OOM: oneAt: the arena limit is reached` (2 GiB, exit 125) for a large header without a fault. 8 functions x 3 inputs fails, 5 x 1 fails too. 3 x 2 fits. Real headers have up to 234 cases. The likely cause, from reading and NOT measured, is in C/HANDOFF-edit.md section C: the places of all program lines are made again for each error line.",
  "",
  "PARTS",
  "1. TESTS FIRST. C/HANDOFF-edit.md sections A and B say what to add to W/s5-compile-test.lang and where (the texts are in C/HANDOFF-limit.md lines 29 to 38 and C/HANDOFF-big.md lines 16 to 33). Then check the file, and run the new entry `big`. It must be RED now (RUN_OOM): write the FAIL lines in the hand-off. If it is green, stop and say so.",
  "2. FIRST REPAIR. In W/s5-compile-rules.lang: `placeAt`, `placesOfSites`, `placeOfLine` (line 139), `ownPlaces` (219), `usedPlaces` (437), as in section C. Check the three files, then measure with C/tools/s6-big.lang, entry `search` (specs like 3,3,long,good, then 5,1, 6,3 and 8,3). Write the numbers.",
  "3. SECOND REPAIR, only what the numbers still need, one step at a time with a measurement after each: one `resultOf` in `askFor` (433) and `resultWith` (438); then `distinctPlaces` (218) and `leftOutOf` (529) without making each text again for each pair; then `laterBuilds` (531) and `unbuiltClosures` (380). Do not change what is already fast enough.",
  "4. END. Entry `big` is green (good and wrong 8 x 3), and the control of the time limit was run from a scratch script and is green. The two comments that say that `timeout` stops the whole build are corrected (rules line 502, s5-compile.lang line 3: for cargocho, cargocho passes the signal on). The three files give exit 0 at the check. Your roots have no `target` directory.",
  "",
  "If the repair of parts 2 and 3 does not make 8 x 3 fit, stop and write the numbers. Do not raise a limit, do not make the header of the test smaller, and do not split a header: that is a decision of the main session.",
  "",
  "RULES",
  "- The results must not change: each old law, each old test and each wanted value stays as it is. New definitions get a law first, then the code. Precise types (`LineNo`, `HeaderPlace`, `LinePlace`, `ErrorSite`), not Text or Nat.",
  "- YOUR BUDGET IS SMALL: the last builder was stopped after 4 messages, at 134,000 tokens. Read only the line windows that are named here, at most 40 lines for each read, never a full file and never two hand-off files in full. Line numbers can have moved: find a definition with errgrep.",
  "- langc only with mcp__langc__check and mcp__langc__run (foreground, below 240 s). Bash may start only `errgrep`, one call, no pipe, chain or prefix. Errand-lang only.",
  "- Never start `one` or `all` on W, and not `main` of the test file. Do not change W/headers/s2-test.json or another file of W, but the three s5-compile files and C/HANDOFF-repair.md. Do not open W/expected, an issue text, a model output or a `fix` directory.",
  "- If the disk hook stops a command (30 GiB floor), write that in the hand-off, and stop.",
  "",
  "BEFORE YOU STOP: check that the three files are not half changed (`mcp__langc__check`, exit 0). Then write C/HANDOFF-repair.md again (at most 40 lines): which parts are done, what changed with line numbers, the measurements, the exact next edit.",
  "STATUS: DONE only when part 4 is done. Else CONTINUE.",
].join("\n");
const repair$checkPrompt = (slots) => [
  "Compare the old and the new text of some errand-lang definitions. Read only: change nothing. (7 findings max, 56 agents max)",
  "",
  "W = /Users/oobi/Documents/issue-laws-work",
  "Reply of the last builder (a claim, not a fact): " + slots.last,
  "W/flows/s5-check/HANDOFF-repair.md names the definitions of W/s5-compile-rules.lang and W/s5-compile.lang that were changed to use less memory. The old text of both files is in W/flows/s5-check/before/.",
  "",
  "YOUR ONLY QUESTION: is there an input for which a changed definition gives another result than the old one? Look at the order of the places, at duplicates, at an empty list, at an error line that is not in the program, at a header entry that is left out of the second build, and at the use of a result that was made one time and is now shared. Look also for a law, a test or a wanted value that was removed or made weaker.",
  "",
  "DO: search the definitions with errgrep in both texts, then read the windows (at most 40 lines for each read, never a full file). Follow the callers one step. Run mcp__langc__check on the three s5-compile files. Do not start `main`, `one` or `all`.",
  "",
  "VERDICT: PASS = each changed definition compared, no other result possible, no law or test weaker. FAULTS = file:line, the input, the old and the new result, at most 40 words each. INCOMPLETE = say which definition is left. An honest INCOMPLETE is better than a PASS that is not complete.",
  "",
  "RULES: langc only with mcp__langc__check and mcp__langc__run. Bash may start only `errgrep`, one call, no pipe, chain or prefix. You are stopped after about 12 messages with tool calls: give your verdict by message 9.",
].join("\n");
const wfInput = wfArgs(argsSchema, args);
let last = null;
for (let round = 1; round <= 8; round += 1) {
  const built = await wfAsk("repair:build:" + round, async () => agent(repair$partPrompt({ round: round ?? null, last: JSON.stringify(last ?? null) }), {
    label: "repair:build:" + round,
    phase: "Build",
    agentType: "wf-builder",
    model: "opus",
    effort: "xhigh",
    schema: builtSchema,
  }));
  if (built == null) {
    return {
      error: "round " + round + ": the builder gave no reply",
      last: last ?? null,
      check: null,
    };
  }
  last = built;
  log("round " + round + ": part " + built.part + ": " + built.status + ": " + built.note);
  if (built.status === "DONE") {
    break;
  }
}
const check = await wfAsk("repair:same-results", async () => agent(repair$checkPrompt({ last: JSON.stringify(last ?? null) }), {
  label: "repair:same-results",
  phase: "Check",
  agentType: "wf-verifier",
  model: "opus",
  effort: "xhigh",
  schema: checkSchema,
}));
return { error: null, last: last ?? null, check: check ?? null };
// Generated from /Users/oobi/Documents/issue-laws-work/flows/s5-check/s5-repair-flow.lang. Change that file, not this one. Checksum 811be672eb1f0d533452b911408df054e3a7c2eacc31a0e113bf4f6dbfd43af8.

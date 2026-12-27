export const meta = {
  name: "s5-merge",
  description: "Finishes the script that merges, checks and freezes the 19 import headers",
  phases: [
    { title: "Build", detail: "one builder at a time, at most 4 rounds" },
    { title: "Check", detail: "attacks a script that the builder calls done" },
  ],
};
const wfRun = { cap: 8, agents: 0, dead: [], dropped: [] };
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
    note: { type: "string", description: "at most 60 words" },
  },
  required: ["status", "note"],
  additionalProperties: false,
};
const attackSchema = {
  type: "object",
  properties: {
    verdict: { type: "string", enum: ["PASS", "FAULTS"] },
    faults: { type: "array", items: { type: "string" }, maxItems: 7 },
  },
  required: ["verdict", "faults"],
  additionalProperties: false,
};
const merge$buildPrompt = (slots) => [
  "Continue the build of an errand-lang script that merges 19 import headers, checks them, and later freezes their hash. Round " + slots.round + " of 4. (7 findings max, 56 agents max)",
  "",
  "W = /Users/oobi/Documents/issue-laws-work",
  "Read first: W/flows/s5-headers/HANDOFF-merge.md. It has the state, drafts for the stubs, the entry design and the test list. The drafts were never checked.",
  "Reply of the builder before you (null in the first round): " + slots.last,
  "Faults that a checker found (null = none yet). Repair each one: " + slots.faults,
  "",
  "Files that you own: W/s5-headers-rules.lang, W/s5-headers.lang, W/s5-headers-test.lang, W/flows/s5-headers/HANDOFF-merge.md. Two other jobs write W/flows/s5-headers/parts/ and W/s5-cargo-fetch*.lang now: do not touch them.",
  "",
  "REQUIREMENT",
  "- Wanted ids: the objects of W/evidence/s2/issues/selection.json with role \"test\" and law true, without \"mitsuhiko/minijinja#992\". That is 19. Read only id, role and law there. DIR = the id with \"/\" and \"#\" replaced by \"-\". Part = W/flows/s5-headers/parts/DIR.json.",
  "- `check` (no write): one line for each part, OK or each fault. Faults: missing file, bad JSON, wrong or extra key, wrong type, empty cases, dep without ../REV, id that does not fit the file name, a text with one of the separators @n@, @+@, @@, %% or a tab, a function name that is not a string of W/out/s5-prepared/DIR/schema.json, a function name that is there two times, a fix directory in a path. Then the set check: exactly the wanted ids. Exit 0 only with no fault, else 1.",
  "- DECISION of the main session on the open point in the hand-off: a newline in dep, cases, name, closure or inputs is a FAULT, not a note, because it reaches the Rust source as the text @n@ and cannot compile. A newline is permitted only in imports and patch.",
  "- `merge`: refuses if W/evidence/s2/test/HEADERS.sha256 or W/out/s5-test exists. Runs the check. Only with no fault, writes the list ordered by id to W/headers/s2-test.json and prints its SHA256. It can run again before the freeze.",
  "- `freeze`: refuses if HEADERS.sha256 or W/out/s5-test exists, or if s2-test.json is not equal to a new merge of the parts. Writes one line in the form of `shasum -a 256` with the ABSOLUTE path, reads it back and compares.",
  "- `checkAt ROOT` and what the tests need: the same rules on a different root.",
  "- Each entry ends in well under one minute. Read each file one time.",
  "",
  "RULES",
  "- Read /Users/oobi/Documents/errand-lang/SKILL.md. Laws first: see the refusal of a law with its stub, then write the implementation until the check passes. Never weaken a law. Use sum types for faults and decisions.",
  "- langc only with mcp__langc__check and mcp__langc__run. Bash may start only `errgrep`, one call, no pipe, chain or prefix, on named files. No Python, no shell script.",
  "- Never edit a file in W/evidence/s2/test/FROZEN.sha256 or RUNNER.sha256: import only.",
  "- Tests: made-up parts in a new directory below $TMPDIR, one good set and one set for each fault kind, plus: merge and freeze refuse when the sums file exists, and freeze refuses a changed s2-test.json. Never start `merge` or `freeze` on W: the main session does that. `check` on W is permitted.",
  "- Do not open W/expected, W/crates, an issue text or a model output. Do not stage, commit or delete anything that you did not create.",
  "- You are stopped after about 12 messages with tool calls, and a stop in the middle loses your work. Put independent reads in one message. Take one part for this round if all is too much: first the rules file until its check passes, then the entries, then the tests. Update HANDOFF-merge.md by message 9.",
  "",
  "REPLY: status DONE only if both checks passed, every test ran and passed, and no stub is left. Otherwise CONTINUE, with what is next in \"note\".",
].join("\n");
const merge$checkPrompt = (slots) => [
  "Attack a new errand-lang script before the main session uses it to freeze the inputs of a measurement. Read only: change nothing in W. (7 findings max, 56 agents max)",
  "",
  "W = /Users/oobi/Documents/issue-laws-work",
  "Files: W/s5-headers-rules.lang, W/s5-headers.lang, W/s5-headers-test.lang. The builder's notes are claims, not facts: W/flows/s5-headers/HANDOFF-merge.md. Its reply: " + slots.note,
  "The requirement is the section REQUIREMENT of W/flows/s5-headers/merge-build.txt.",
  "For comparison: W/s3-run.lang lines 30 to 46 (how the header fields are joined and split) and W/s5-run.lang lines 105 to 125 (the paths that the runner reads).",
  "",
  "TRY TO BREAK IT",
  "1. Can `check` exit 0 with a fault of the list, or with 18 or 20 parts, or with a wrong id? Is a stub left that reports no fault?",
  "2. Is a newline outside imports and patch a fault? Does each separator count?",
  "3. Can `merge` or `freeze` write when HEADERS.sha256 or out/s5-test exists? Can `freeze` accept a file that differs from the parts?",
  "4. Does the sums line have the exact form that the runner verifies (64 hex digits, two spaces, absolute path, newline)?",
  "5. Does an entry or a test write in W where it must not? Is a file changed that is in FROZEN.sha256 or RUNNER.sha256 of W/evidence/s2/test?",
  "6. Do the laws state the requirement, or only repeat the implementation?",
  "7. Run mcp__langc__check on the two scripts, then the test entry one time, then `check` on W. Add your own made-up bad part in a new directory below $TMPDIR if a case is not tested. Never start `merge` or `freeze` on W. Parts can be missing on W while another job writes them: that is not a fault of the script.",
  "",
  "langc only with mcp__langc__check and mcp__langc__run. Bash may start only `errgrep`, one call, no pipe, chain or prefix, on named files. Do not open W/expected, W/crates, an issue text or a model output.",
  "",
  "REPLY: PASS only if you ran the checks and found no fault that must be repaired. Give each fault in at most 40 words with file:line and a concrete failure.",
].join("\n");
const wfInput = wfArgs(argsSchema, args);
let last = null;
let faults = null;
let end = null;
for (let round = 1; round <= 4; round += 1) {
  const built = await wfAsk("merge:build:" + round, async () => agent(merge$buildPrompt({
    round: round ?? null,
    last: JSON.stringify(last ?? null),
    faults: JSON.stringify(faults ?? null),
  }), {
    label: "merge:build:" + round,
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
      end: end ?? null,
    };
  }
  last = built;
  end = null;
  log("round " + round + ": " + built.status);
  if (built.status === "DONE") {
    const attack = await wfAsk("merge:check:" + round, async () => agent(merge$checkPrompt({ note: built.note ?? null }), {
      label: "merge:check:" + round,
      phase: "Check",
      agentType: "wf-verifier",
      model: "opus",
      effort: "xhigh",
      schema: attackSchema,
    }));
    if (attack == null) {
      return {
        error: "round " + round + ": the checker gave no reply",
        last: last ?? null,
        end: end ?? null,
      };
    }
    end = attack;
    faults = attack.faults;
    if (attack.verdict === "PASS") {
      break;
    }
  }
}
return { error: null, last: last ?? null, end: end ?? null };
// Generated from /Users/oobi/Documents/issue-laws-work/flows/s5-headers/s5-merge-flow.lang. Change that file, not this one. Checksum aad8b56d33a346532f186f8523c21a4a385640bf2de74a11eaa851d5a24c79c0.

export const meta = {
  name: "s5-settle",
  description: "Settles the time-out question, the size of one issue and the comparison with the adapter, then edits the test file",
  phases: [
    {
      title: "Probe",
      detail: "two builders with scratch files and three readers, at the same time",
    },
    { title: "Edit", detail: "one builder adds the tests that the probes ask for" },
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
const wfCapped = (name, cap, xs) => {
  if (xs.length > cap) {
    const text = name + ": " + (xs.length - cap) + " of " + xs.length + " items are over the cap of " + cap + " and were not started";
    wfRun.dropped = [...wfRun.dropped, text];
    log(text);
  }
  return xs.slice(0, cap);
};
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
const replySchema = {
  type: "object",
  properties: {
    status: { type: "string", enum: ["NO FAULT", "FAULT", "INCOMPLETE"] },
    faults: { type: "array", items: { type: "string" }, maxItems: 3 },
    note: { type: "string", description: "at most 80 words" },
  },
  required: ["status", "faults", "note"],
  additionalProperties: false,
};
const replySchema2 = {
  type: "object",
  properties: {
    verdict: { type: "string", enum: ["SAME", "DIFFERENT", "INCOMPLETE"] },
    faults: { type: "array", items: { type: "string" }, maxItems: 3 },
    looked: { type: "string", description: "what was compared, at most 60 words" },
  },
  required: ["verdict", "faults", "looked"],
  additionalProperties: false,
};
const editedSchema = {
  type: "object",
  properties: {
    status: { type: "string", enum: ["DONE", "INCOMPLETE"] },
    changed: { type: "array", items: { type: "string" }, maxItems: 7 },
    note: { type: "string", description: "at most 80 words" },
  },
  required: ["status", "changed", "note"],
  additionalProperties: false,
};
const settle$limitPrompt = [
  "Answer one question about a build script, with a proof. (7 findings max, 56 agents max)",
  "",
  "W = /Users/oobi/Documents/issue-laws-work",
  "S = /private/tmp/claude-501/s/111893687596/scratchpad (your scratch files go here, names start with `s6-limit`)",
  "ROOT = /private/tmp/claude-501/s/293635483594/scratchpad/s5d1-root2 (a finished test root; only you use it now)",
  "",
  "THE QUESTION: the script W/s5-compile.lang stops a build after a time limit (`inGroup` in W/s5-compile-rules.lang, coreutils `timeout`). Each rustc is started by our compiled wrapper (ROOT/out/s5-compile/rustc-limit-2048) with procRun of errand-lang. Can a rustc go on after the limit?",
  "",
  "KNOWN (runs of 2026-12-26, 12:06)",
  "- W/flows/s5-headers/tools/s5e8-slow.lang was run with ROOT. A proc macro writes killer/early.txt, sleeps 15 s, then writes killer/late.txt. The limit is 12 s, and the script looks 25 s later.",
  "- Arm 1 (the command of the script, `timeout 12`): early.txt is there, late.txt is not.",
  "- Arm 2 (`timeout --foreground 12`, meant as a control): the same, late.txt is NOT there. So no run has shown that this check can see a rustc that goes on.",
  "- procRun calls setpgid: /Users/oobi/Documents/errand-lang/src/run/cmd_proc.c, lines 344, 778, 1007, 1064. So rustc is probably NOT in the process group that `timeout` stops, and something else stops it.",
  "",
  "DO",
  "1. Copy the tool to S/s6-limit.lang and add a real control: `timeout -s CONT 12` with the same build. That signal stops nothing, so the build goes on and late.txt must be there. If it is not there, the check is blind: find out why before anything else.",
  "2. Read cmd_proc.c by windows: which signals does a langc program handle, what does it do with its child at TERM, INT, HUP and KILL, and what does the outer procRun do when its own limit ends (which signal, to which group)? Say in one or two sentences why arm 2 stops the rustc.",
  "3. Look for a path that the script really uses and that leaves a rustc: KILL to the wrapper, the limit of procRun before the limit of `timeout`, a stop of the langc tool. Prove it with a run of the same form, or say that you did not run it. A stop from outside (the tool or the USER kills langc) is known and has its own text in the script: it is not a fault.",
  "4. Write W/flows/s5-check/HANDOFF-limit.md, at most 40 lines: the answer, the output that shows it, and the exact lines to add to W/s5-compile-test.lang (near lines 122 to 136, `timeCases`) so that the test has this control. Do not edit W/s5-compile-test.lang: another agent does that.",
  "",
  "STATUS: NO FAULT = the control sees a rustc that goes on, and arm 1 shows that none does. FAULT = a path of the script leaves a rustc (give the proof). INCOMPLETE = anything else.",
  "",
  "RULES",
  "- langc only with mcp__langc__check and mcp__langc__run (foreground, below 240 s for each run). Bash may start only `errgrep`, one call, no pipe, chain or prefix. New scripts in errand-lang only. In the sandbox you cannot see processes of other commands, so use the marker files.",
  "- Put ROOT back as it was: parent/src/lib.rs of own-crate-17 as the tool leaves it, no `target` directory.",
  "- Do not edit a file of W, but the hand-off file above. Never start `one`, `all` or `main` of the test file. Do not open W/expected, an issue text, a model output or a `fix` directory.",
  "- If the disk hook stops a command (30 GiB floor), stop, and give a fault that starts with \"DISK\".",
  "- You are stopped after about 12 messages with tool calls. Put independent calls in one message, and write the hand-off file by message 9.",
].join("\n");
const settle$bigPrompt = [
  "Measure if one large header fits in one langc process. (7 findings max, 56 agents max)",
  "",
  "W = /Users/oobi/Documents/issue-laws-work",
  "S = /private/tmp/claude-501/s/111893687596/scratchpad (your scratch files go here, names start with `s6-big`)",
  "",
  "BACKGROUND: W/s5-compile.lang compiles one import header for each of 19 issues on the source of a parent crate. A langc process has a fixed arena of 2 GiB (`langc: RUN_OOM: ... the arena limit is reached`, exit 125). One process did not have room for 19 small made-up issues, so `all` now starts one child process (`issueAt`) for each issue. Nobody measured if ONE large issue fits. The largest real header, statrs-dev-statrs-463, gives a program of 1181 lines (`show`).",
  "",
  "DO",
  "1. Read the helpers in W/s5-compile-test.lang by windows: how a root is made (`madeCrate`, `putText`, the made-up header file, the entries `repairs`, `pairs`, `children`), and how `oneAt` and `issueAt` are started. HANDOFF notes: the first two sections of W/flows/s5-headers/HANDOFF-compile.md.",
  "2. Write S/s6-big.lang: it makes a new root S/s6-big-root with a made-up crate and one large made-up header: 8 functions, 3 inputs for each, all laws forms that the script makes, one function whose result has no PartialEq (so the second build without same_as is made too), and long but correct input text, so that the program is at least as long as 1181 lines. Then it starts `oneAt` for this issue, and prints the exit code, the result line and the time.",
  "   Second case: the same header with a type error in each of the 8 functions, so that the compiler output is as long as it can be. The wanted result is HEADER FAULT with the right places, not RUN_OOM and not UNKNOWN.",
  "3. If one gives RUN_OOM: find the smallest header that does (functions x inputs), and name the definition in the message. Do not repair the script.",
  "4. Write W/flows/s5-check/HANDOFF-big.md, at most 40 lines: the numbers (functions, inputs, program lines, exit, result line, seconds), and the exact text to add to W/s5-compile-test.lang as a new small group of cases with its own entry `big` and a line in `main`. Do not edit W/s5-compile-test.lang: another agent does that.",
  "",
  "STATUS: NO FAULT = both cases gave the wanted result. FAULT = RUN_OOM or a wrong result, with the proof. INCOMPLETE = anything else.",
  "",
  "RULES",
  "- langc only with mcp__langc__check and mcp__langc__run (foreground, below 240 s for each run). Bash may start only `errgrep`, one call, no pipe, chain or prefix. New scripts in errand-lang only: read /Users/oobi/Documents/errand-lang/SKILL.md only if you need it. A law stands before the code, and no law is made weaker.",
  "- No real header and no real crate: `one` and `all` on W are forbidden, and so is `main` of the test file. Do not open W/expected, an issue text, a model output or a `fix` directory.",
  "- One cargo build at a time. Delete the `target` directories of your root at the end.",
  "- If the disk hook stops a command (30 GiB floor), stop, and give a fault that starts with \"DISK\".",
  "- You are stopped after about 12 messages with tool calls. Put independent calls in one message, and write the hand-off file by message 9.",
].join("\n");
const settle$samePrompt = (slots) => [
  "Compare two generated Rust programs with the text of the adapter that the measurement uses. Read only: change nothing in W. (7 findings max, 56 agents max)",
  "",
  "W = /Users/oobi/Documents/issue-laws-work",
  "YOUR TWO ISSUES: " + slots.a + " and " + slots.b + ". Do the first one to its end before the second one.",
  "",
  "BACKGROUND: later, the measurement builds each claim of a model with `programOf` and `checksOfClaim` of W/s3-adapter.lang (97 lines) and `evaluate` of W/s3-run.lang. W/s5-compile.lang compiles the import headers (W/headers/s2-test.json) before that, to show that each header can be built. That is worth nothing if its program is not the text that the adapter makes.",
  "",
  "THE QUESTION: is there a header entry or input of these two issues that compiles in the program of `show` and fails in the program of the adapter, or the reverse?",
  "",
  "DO",
  "1. mcp__langc__run on W/s5-compile.lang, entry `show`, args [the issue directory name]. Its output is a Rust program (statrs is 1181 lines: read it by windows from the saved file that the size guard names).",
  "2. Read W/s3-adapter.lang by windows, and the header object of the issue in W/headers/s2-test.json (search for the id with errgrep, then read a window). The parts are also in W/flows/s5-headers/parts/" + slots.a + ".json and W/flows/s5-headers/parts/" + slots.b + ".json.",
  "3. Compare: the imports (same lines, same place), the crate attributes, the cases blocks, each entry with each input for each form of law that the adapter can make (same call text, same borrow or clone, same use of the result), the selection of an entry by the last segment of its name, closures that the adapter makes and `show` does not, and the reverse. Look also at pairs of entries with the same last segment.",
  "4. Cargo.toml: `manifestOf` in W/s5-cargo-fetch-rules.lang:85 calls `manifestText` of W/s3-run.lang:33. Compare the cells for the dependency, its features and the patch for your two issues.",
  "",
  "VERDICT: SAME = both issues compared to the end and no difference that can change a compile result. DIFFERENT = give each difference with file:line, the entry and the two texts, at most 40 words each. INCOMPLETE = you could not finish: say which issue and which part is left.",
  "An entry without an input, named by the script as such, is known for http#785 and croner#72 (`alternative_weekdays`): not a fault.",
  "",
  "RULES",
  "- langc only with mcp__langc__run and mcp__langc__check. Bash may start only `errgrep`, one call, no pipe, chain or prefix.",
  "- `show` and `look` are the only entries that you may start on W. Never `one`, `all`, `fetch`, `freeze`, `runs`.",
  "- Do not open W/expected, an issue text, a model output, a fix archive or a `fix` directory.",
  "- You are stopped after about 12 messages with tool calls. Put independent reads in one message, and read by windows.",
].join("\n");
const settle$editPrompt = (slots) => [
  "Put the tests of two probes in one test file, and repair a proven fault if there is one. (7 findings max, 56 agents max)",
  "",
  "W = /Users/oobi/Documents/issue-laws-work",
  "S = /private/tmp/claude-501/s/111893687596/scratchpad (your scratch files go here, names start with `s6-edit`)",
  "",
  "REPLIES OF THE PROBES (claims, not facts)",
  "- time limit: " + slots.limit,
  "- large header: " + slots.big,
  "- same text as the adapter: " + slots.same,
  "Their hand-off files: W/flows/s5-check/HANDOFF-limit.md and W/flows/s5-check/HANDOFF-big.md. A probe that is null or INCOMPLETE gives no test: do the other parts, then answer INCOMPLETE and name it.",
  "",
  "DO",
  "1. Read the two hand-off files, and the windows of W/s5-compile-test.lang that they name.",
  "2. Add the control for the time limit to `timeCases`: a build with a limit that stops nothing must write late.txt, then the marker files are deleted and the old cases follow. Keep each old case and each wanted value.",
  "3. Add the cases of the large header, with their own entry `big` and a line in `main`.",
  "4. A FAULT of a probe, or a DIFFERENT of a comparison: first a red test or a law that fails, then the smallest repair in W/s5-compile-rules.lang or W/s5-compile.lang. Read the proof first. If you do not agree with a fault, do not repair it: say why. Never make a law or a wanted value weaker.",
  "5. mcp__langc__check on W/s5-compile-rules.lang, W/s5-compile.lang and W/s5-compile-test.lang: exit 0 for the three.",
  "6. Run the entry `big` with a new root S/s6-edit-root1. For the control, run the smallest entry that has `timeCases`, if there is one below 240 s; if there is none, run the control alone from a scratch script that imports it. Do NOT start `main`: the main session does that.",
  "7. Write W/flows/s5-check/HANDOFF-edit.md, at most 40 lines: what changed with line numbers, what was red and then green, what was run and its result, what is not tested.",
  "",
  "STATUS: DONE only if steps 1 to 7 are done and all checks gave exit 0. If not, INCOMPLETE. `changed` names each changed file with the definitions.",
  "",
  "RULES",
  "- langc only with mcp__langc__check and mcp__langc__run (foreground, below 240 s for each run). Bash may start only `errgrep`, one call, no pipe, chain or prefix. Errand-lang only; prefer precise types (the file has `TestLabel`, `Count`, `RustText`) to Text and Nat.",
  "- `one` and `all` on W are forbidden. Do not change W/headers/s2-test.json or a frozen file (s3-*.lang, s5-run*.lang, s5-fetch*.lang). Do not open W/expected, an issue text, a model output or a `fix` directory.",
  "- Delete the `target` directories of your roots. If the disk hook stops a command, stop, and say \"DISK\" in the note.",
  "- You are stopped after about 12 messages with tool calls. Put independent calls in one message. Write the hand-off file by message 10.",
].join("\n");
const wfInput = wfArgs(argsSchema, args);
const pairs = [
  { a: "Hexagon-croner-rust-72", b: "hyperium-http-785" },
  { a: "servo-html5ever-763", b: "petgraph-petgraph-974" },
  { a: "image-rs-image-2918", b: "statrs-dev-statrs-463" },
];
const [limit, big, same] = await parallel([
  async () => {
    const reply = await wfAsk("settle:limit", async () => agent(settle$limitPrompt, {
      label: "settle:limit",
      phase: "Probe",
      agentType: "wf-builder",
      model: "opus",
      effort: "xhigh",
      schema: replySchema,
    }));
    return reply ?? null;
  },
  async () => {
    const reply = await wfAsk("settle:big", async () => agent(settle$bigPrompt, {
      label: "settle:big",
      phase: "Probe",
      agentType: "wf-builder",
      model: "opus",
      effort: "xhigh",
      schema: replySchema,
    }));
    return reply ?? null;
  },
  async () => {
    const compared = await pipeline(wfCapped("compared", 3, pairs),
      async (x) => {
        const reply = await wfAsk("settle:same:" + x.a, async () => agent(settle$samePrompt({ a: x.a ?? null, b: x.b ?? null }), {
          label: "settle:same:" + x.a,
          phase: "Probe",
          agentType: "wf-verifier",
          model: "opus",
          effort: "xhigh",
          schema: replySchema2,
        }));
        return { a: x.a ?? null, b: x.b ?? null, reply: reply ?? null };
      },
    );
    return compared ?? null;
  },
]);
const edited = await wfAsk("settle:edit", async () => agent(settle$editPrompt({
  limit: JSON.stringify(limit ?? null),
  big: JSON.stringify(big ?? null),
  same: JSON.stringify(same ?? null),
}), {
  label: "settle:edit",
  phase: "Edit",
  agentType: "wf-builder",
  model: "opus",
  effort: "xhigh",
  schema: editedSchema,
}));
return {
  limit: limit ?? null,
  big: big ?? null,
  same: same ?? null,
  edited: edited ?? null,
};
// Generated from /Users/oobi/Documents/issue-laws-work/flows/s5-check/s5-settle-flow.lang. Change that file, not this one. Checksum 8c7b1dd31e0f2959616dfa15537c35087307fc6df47a2366d79ad96e22c67862.

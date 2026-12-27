export const meta = {
  name: "s5-verify",
  description: "Six read-only checkers, one question each, on the compile check of the import headers",
  phases: [
    {
      title: "Check",
      detail: "one question for each checker, all at the same time",
    },
  ],
};
const wfRun = { cap: 6, agents: 0, dead: [], dropped: [] };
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
    verdict: { type: "string", enum: ["PASS", "FAULTS", "INCOMPLETE"] },
    faults: { type: "array", items: { type: "string" }, maxItems: 3 },
    looked: {
      type: "string",
      description: "the definitions read and the cases tried, at most 80 words",
    },
  },
  required: ["verdict", "faults", "looked"],
  additionalProperties: false,
};
const verify$onePrompt = (slots) => [
  "Attack one property of an errand-lang script before it compiles 19 import headers on third-party sources. Read only: change nothing in W. (7 findings max, 56 agents max)",
  "",
  "YOUR ONLY QUESTION: " + slots.question,
  "Other checkers have the other questions. Do not look at them.",
  "",
  "W = /Users/oobi/Documents/issue-laws-work",
  "S = /private/tmp/claude-501/s/465332834501/scratchpad",
  "- The script: W/s5-compile.lang (about 150 lines, long lines) and W/s5-compile-rules.lang (about 600 lines). The tests: W/s5-compile-test.lang.",
  "- The saved output of the last full test run on the present text: S/s6-root1.out.txt. Do NOT start the entry `main` of the test file: it is long, and it was run for you. A pass line shows what one case did, not that the property holds.",
  "- The requirement: the section REQUIREMENT of W/flows/s5-headers/compile-build.txt. Notes of the builders (claims, not facts): W/flows/s5-check/HANDOFF-repair.md. The text before the repair: W/flows/s5-check/before/.",
  "",
  "DO",
  "1. First message: search the two script files with errgrep for the definitions that your question needs, and read those windows in the next message. Never read a full file.",
  "2. Try to break the property: name a concrete state or input, and follow it through the definitions to the result line. If a small made-up case can decide it in below 200 s, write it... only if you have a tool that writes files; if not, decide by reading and say so.",
  "3. For each thing that you call a fault: say which line lets it happen, what goes in, and what wrong result comes out. A missing test alone is not a fault: put it in `looked`.",
  "",
  "VERDICT: PASS = you followed each path that your question names, and no fault must be repaired. FAULTS = at least one fault that can give a wrong result, a loss of data or a grind of the machine on the 19 real issues: file:line and a concrete failure, at most 40 words each. INCOMPLETE = you could not follow each path: say which is left. INCOMPLETE is an honest answer; a PASS that is not complete does damage.",
  "",
  "RULES",
  "- langc only with mcp__langc__check and mcp__langc__run. Bash may start only `errgrep`, one call, no pipe, chain or prefix, on named files.",
  "- On W you may start only `look` and `show DIR`. Never `one`, `all`, `fetch`, `freeze` or `runs`.",
  "- Do not open W/expected, an issue text, a model output, a fix archive or a `fix` directory.",
  "- If the disk hook stops a command, do not try it again: go on by reading.",
  "- You are stopped after about 12 messages with tool calls. Put independent reads in one message, and give your verdict by message 10.",
].join("\n");
const wfInput = wfArgs(argsSchema, args);
const questions = [
  {
    name: "compiles",
    question: "Can a result be COMPILES (or COMPILES WITHOUT same_as) when a build failed, did not run, hit the time or memory limit, or used another header text? Follow one issue from the exit of cargocho to its result line, for the build with same_as and the build without it.",
  },
  {
    name: "blame",
    question: "Can a CRATE FAULT be reported as a HEADER FAULT, or the reverse, and can the place (entry, input, imports, cases block) be wrong? Look at how a line of the compiler output becomes a place, also for an error in a macro, an error with more than one span, and an error without a span.",
  },
  {
    name: "writes",
    question: "What does the script write, delete or start outside its own places? It must not run a built program, use the network, write in harness-parent or in a parent source, or delete a directory that it did not make. It must stop below the disk floor before each build, and one and all must refuse when W/out/s5-test exists.",
  },
  {
    name: "memory",
    question: "Can a rustc run without the 2048 MiB limit: through sccache (rustc-wrapper in ~/.cargo/config.toml), for a dependency, for a proc macro, in the second build, in a child process of all, or when the wrapper file is missing or old? Is the result MEMORY when the limit stops a rustc? Known and accepted by the USER: the linker, build scripts and cargo have no limit, and two rustc run at a time.",
  },
  {
    name: "time",
    question: "Is the result TIME when the limit ends a build, and is no rustc left after it? Does the test show this with a control that goes red when a rustc does go on (W/flows/s5-check/HANDOFF-limit.md)? Is the limit of the outer process longer than the limit of the build in each place, also in a child process of all?",
  },
  {
    name: "children",
    question: "The entry all starts one child process (issueAt) for each issue. Can a child without a result, with another header file, with a wrong last line, or for another issue be counted as a result? Does all stop and keep RUNNING then, and does the next start refuse with a text that says what to look for? Is the sum of the results always 19?",
  },
];
const answers = await pipeline(wfCapped("answers", 6, questions),
  async (x) => {
    const reply = await wfAsk("verify:" + x.name, async () => agent(verify$onePrompt({ question: x.question ?? null }), {
      label: "verify:" + x.name,
      phase: "Check",
      agentType: "wf-verifier",
      model: "opus",
      effort: "xhigh",
      schema: replySchema,
    }));
    return { name: x.name ?? null, reply: reply ?? null };
  },
);
return { answers: answers ?? null };
// Generated from /Users/oobi/Documents/issue-laws-work/flows/s5-check/s5-verify-flow.lang. Change that file, not this one. Checksum dfe16ee8c32c1163d6f4e9a529acce4c2f891dc7d7724113dc59c720433f2b10.

export const meta = {
  name: "s5-compile",
  description: "Builds and attacks the script that compiles the 19 import headers on the parent sources",
  phases: [
    { title: "Build", detail: "one builder at a time, at most 5 rounds" },
    {
      title: "Check",
      detail: "two checkers with different lenses, the second only after a PASS of the first",
    },
  ],
};
const wfRun = { cap: 15, agents: 0, dead: [], dropped: [] };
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
const compile$buildPrompt = (slots) => [
  "Build an errand-lang script that compiles 19 import headers on the parent sources, before the headers are frozen. Round " + slots.round + " of 5. (7 findings max, 56 agents max)",
  "",
  "W = /Users/oobi/Documents/issue-laws-work",
  "Read first, if it is there: W/flows/s5-headers/HANDOFF-compile.md (state of the builder before you; its claims are not facts until a check ran).",
  "Reply of the builder before you (null in the first round): " + slots.last,
  "Faults of the first checker, safe and honest results (null = none yet). Repair each one: " + slots.faults,
  "Faults of the second checker, the same Rust text as the adapter (null = none yet). Repair each one: " + slots.textFaults,
  "",
  "SECOND WORKFLOW. A first workflow of 5 rounds made the three files: their checks pass and 46 tests pass. Do not start again from zero. In the first round, repair these open points, each with a test:",
  "A. All pieces share one `main` (s5-compile-rules.lang:41,65,75). A type error in a same_as piece (no PartialEq or no Debug) makes rustc skip the borrow check, so a borrow error in a never_panics piece is not reported. The adapter builds each law alone. So after a HEADER FAULT with errors only in same_as pieces, build again with only the never_panics pieces and report that result too. New result: COMPILES WITHOUT same_as, with the names of the entries. It is not COMPILES, and the exit stays 1.",
  "B. A full disk during a build gives CRATE FAULT (s5-compile-rules.lang:144,168). After each failed build, read the disk again and look for `No space left on device` and `os error 28`: then the result is DISK. `could not compile NAME` without a cause that the script can show is UNKNOWN, not CRATE FAULT.",
  "C. For an error without a place in the source (linker, compiler killed), cargocho gives only stderr, and the text of rustc is lost (s5-compile.lang:47,56). DIR.txt and the printed lines must have the real cause: get it from the JSON output, or from one more build with plain cargo and the same settings.",
  "D. The 4 GB memory limit is NOT enforced. The USER has a rule: a hard 4 GB limit for each long run. Look at W/s4-watch-rules.lang, W/out/s4-rustc-limit and W/evidence/s2/ab-rate/limit.txt for what was tried before. `taskpolicy -m` does not reach a child process, but a small compiled errand program as RUSTC_WRAPPER can start each rustc below its own limit (with `-j 2`: 2 GB for each one), and a watcher that adds the memory of the process group and stops the group above 4 GB is another way. Prove the limit with a made-up program that asks for too much memory and must end with MEMORY. Such a proof must not take more than 5 GB, and it must not leave a file of more than 1 MB. If no way works, write exactly what you tried and what happened, and say it in \"note\": the main session then asks the USER.",
  "E. Not tested before: a compiler that is killed by a signal, and a linker failure.",
  "",
  "Files that you own: W/s5-compile-rules.lang (pure rules and laws), W/s5-compile.lang (entries), W/s5-compile-test.lang (offline tests), W/flows/s5-headers/HANDOFF-compile.md. Change no other file.",
  "",
  "WHY",
  "A model will later write laws about these crates. For each issue, a frozen adapter puts the header (imports, cases, closures, inputs) and the law into one Rust program and builds it. A header that does not compile loses all laws of its issue, and after the freeze it cannot be repaired. So this script must build the same Rust text that the adapter makes, without a law of a model.",
  "",
  "SOURCES TO READ, only the parts you need",
  "- W/s3-adapter.lang: how a header entry becomes Rust text (it selects an entry by the last segment of the name), which forms of law it can make for a function, and what each form does with the result (compare, Debug, unwrap).",
  "- W/s3-run.lang: `oneHarness`, `harnessOf`, `harnessRows`, `manifestText`, `cargoHome`: how the program is written and built, with which cargo command, time limit and memory limit.",
  "- W/s5-cargo-fetch.lang and W/s5-cargo-fetch-rules.lang: how the header file is read, the disk reading and its floor, and what a complete download is.",
  "- One object of W/headers/s2-test.json as an example.",
  "",
  "REQUIREMENT",
  "1. Input: W/headers/s2-test.json (19 objects). DIR = the id with \"/\" and \"#\" replaced by \"-\". Print the SHA256 of the file at the start, so that a result belongs to one file.",
  "2. For each issue, one program: the patch, the imports and the cases of the header as the adapter writes them, then for EACH entry of `functions` and EACH input a separate piece of code that uses the closure and the result in the same way as the adapter. Cover each form of law that the adapter can make for that entry without a text from a model. If a form needs such a text, name it in the hand-off as not covered. Import and call the functions of s3-adapter.lang and s3-run.lang. Copy text only if it cannot be imported, and say so.",
  "3. BUILD ONLY. Never run the built program or a test in it.",
  "4. Place: a new directory W/crates/DIR/harness-compile, next to harness-parent, because `dep` has paths relative to it. Write nothing in harness-parent, in harness-fix, or in the parent source. Copy Cargo.lock from harness-parent. No Cargo.lock there = the issue is NOT FETCHED: report it and do not build it.",
  "5. Build: offline, `cargocho` with `-j 2`, the same cargo home, the same toolchain and profile as `oneHarness`, one crate at a time, 4 GB memory limit in the way of s3-run.lang (if it has none there, say so in the hand-off), 900 s for each crate. If the command must differ from the one of `oneHarness`, say how in the hand-off.",
  "6. Before each crate, read the free disk and stop below the floor of s5-cargo-fetch. After each crate, delete only the `target` directory that this script made in harness-compile.",
  "7. The result of an issue is a sum type: COMPILES; HEADER FAULT (an error in the text of the header, with the name of the entry and the number of the input, or `imports` or `cases`); CRATE FAULT (the parent crate or one of its dependencies does not build, for example `deny(warnings)`); NOT FETCHED; TIME; MEMORY; DISK. A result that fits none of these is UNKNOWN with the exit code, never COMPILES.",
  "8. Print one line for each issue when it ends. For a fault, also the first 20 lines of the compiler error. Write the full compiler output to W/out/s5-compile/DIR.txt. End with a count for each result. Exit 0 only if all 19 give COMPILES, else 1.",
  "9. Entries: `look` (no build, no write: for each issue, fetched or not fetched, and the number of entries and inputs), `show DIR` (prints the Rust program, no build), `one DIR` (builds one issue), `all`, and the same with a ROOT for the tests. An unknown DIR is exit 1. `one` and `all` refuse if W/out/s5-test exists, because then a measurement has started.",
  "",
  "RULES",
  "- Read /Users/oobi/Documents/errand-lang/SKILL.md. Laws first: see the refusal of a law with its stub, then write the implementation until the check passes. Never weaken a law. Precise types: sum types for results and decisions, no Bool flags.",
  "- langc only with mcp__langc__check and mcp__langc__run. Bash may start only `errgrep`, one call, no pipe, chain or prefix, on named files. No Python, no shell script, no JavaScript.",
  "- Never edit a file named in W/evidence/s2/test/FROZEN.sha256 or RUNNER.sha256: import only.",
  "- Tests: a made-up ROOT in a new directory below $TMPDIR, with small made-up crates that need no download. Cases: a header that compiles; a type error in one closure; a type error in the second input of an entry; a bad import; a bad line in cases; a parent crate that fails with `deny(warnings)`; no Cargo.lock; an exit that fits no other result; disk below the floor. Look that the reported place is the right entry and input. Look that the harness-parent directory has not changed.",
  "- Do not start `one` or `all` on W: the main session does that after the download. `look` and `show DIR` on W are permitted.",
  "- Free disk is near the floor of the disk hook (30 GiB). Delete the `target` directories of your own tests when a test run ends. If the disk hook stops a command, stop, and reply CONTINUE with \"DISK\" as the first word of \"note\". Do not work around the hook.",
  "- No network. Do not start `s5-cargo-fetch.lang fetch`. Do not start more than one cargo build at a time.",
  "- Do not open W/expected, an issue text, a model output, a fix archive or a `fix` directory. Do not stage, commit or delete anything that you did not create.",
  "- You are stopped after about 12 messages with tool calls, and a stop in the middle loses your work. Put independent reads in one message. Take one part for this round if all is too much: first the rules file until its check passes, then the entries, then the tests. Update HANDOFF-compile.md by message 9: state, what ran with which result, what is not covered, next steps.",
  "",
  "REPLY: status DONE only if the three checks passed, every test ran and passed, `look` ran on W, and no stub is left. Otherwise CONTINUE, with what is next in \"note\".",
].join("\n");
const compile$checkPrompt = (slots) => [
  "Attack a new errand-lang script before the main session uses it. It compiles 19 import headers on third-party sources. Read only: change nothing in W. (7 findings max, 56 agents max)",
  "",
  "W = /Users/oobi/Documents/issue-laws-work",
  "Files: W/s5-compile-rules.lang, W/s5-compile.lang, W/s5-compile-test.lang. The notes of the builder are claims, not facts: W/flows/s5-headers/HANDOFF-compile.md. Its reply: " + slots.note,
  "The requirement is the section REQUIREMENT of W/flows/s5-headers/compile-build.txt.",
  "",
  "YOUR LENS: " + slots.lens,
  "",
  "RULES",
  "- Run mcp__langc__check on the three files, then what your lens needs. You can add a made-up case in a new directory below $TMPDIR. One cargo build at a time.",
  "- Never start the entries `one` or `all` on W, and never `s5-cargo-fetch.lang fetch`. `look` and `show DIR` on W are permitted. A crate that is not downloaded on W is not a fault of the script.",
  "- langc only with mcp__langc__check and mcp__langc__run. Bash may start only `errgrep`, one call, no pipe, chain or prefix, on named files.",
  "- Do not open W/expected, an issue text, a model output, a fix archive or a `fix` directory.",
  "- Free disk is near the floor of the disk hook (30 GiB). Delete the `target` directories of your own cases. If the disk hook stops a command, stop, and give that as a fault that starts with \"DISK\".",
  "- You are stopped after about 12 messages with tool calls. Put independent reads in one message.",
  "",
  "REPLY: PASS only if you ran the checks and found no fault that must be repaired. Give each fault in at most 40 words with file:line and a concrete failure.",
].join("\n");
const wfInput = wfArgs(argsSchema, args);
let last = null;
let faults = null;
let textFaults = null;
let end = null;
let same = null;
for (let round = 1; round <= 5; round += 1) {
  const built = await wfAsk("compile:build:" + round, async () => agent(compile$buildPrompt({
    round: round ?? null,
    last: JSON.stringify(last ?? null),
    faults: JSON.stringify(faults ?? null),
    textFaults: JSON.stringify(textFaults ?? null),
  }), {
    label: "compile:build:" + round,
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
      same: same ?? null,
    };
  }
  last = built;
  end = null;
  same = null;
  log("round " + round + ": " + built.status);
  if (built.status === "DONE") {
    const attack = await wfAsk("compile:check:" + round, async () => agent(compile$checkPrompt({
      note: built.note ?? null,
      lens: "SAFE AND HONEST RESULTS. Can a result be COMPILES when the build failed, did not run, hit the time or memory limit, or used another header? Can a CRATE FAULT be reported as a HEADER FAULT or the reverse? Does it run a built program, use the network, write in harness-parent or the parent source, delete a directory that it did not make, or continue below the disk floor? Do one and all refuse when W/out/s5-test exists? Does the 4 GB limit really stop a build, also in a child process, and is the result then MEMORY? Look at the points A to E of the section SECOND WORKFLOW in compile-build.txt. Run the test entry one time and look at what each test really proves.",
    }), {
      label: "compile:check:" + round,
      phase: "Check",
      agentType: "wf-verifier",
      model: "opus",
      effort: "xhigh",
      schema: attackSchema,
    }));
    if (attack == null) {
      return {
        error: "round " + round + ": the first checker gave no reply",
        last: last ?? null,
        end: end ?? null,
        same: same ?? null,
      };
    }
    end = attack;
    faults = attack.faults;
    const fidelity = await wfAsk("compile:same-text:" + round, async () => agent(compile$checkPrompt({
      note: built.note ?? null,
      lens: "THE SAME RUST TEXT AS THE ADAPTER. Read W/s3-adapter.lang and oneHarness in W/s3-run.lang yourself, then compare with the output of show DIR for at least 6 issues of different kinds, among them Hexagon-croner-rust-72, hyperium-http-785, servo-html5ever-763 and image-rs-image-2918. Is each entry with each input in the program, one time for each form of law? Are the imports, the patch, the cases and the use of the result the same as in the adapter, with the same edition, profile, toolchain and dependencies? Which program does the S5 measurement (W/s5-run.lang, entry laws) really build? Name a header that compiles here and fails there, or the reverse. You do not need to run the test entry.",
    }), {
      label: "compile:same-text:" + round,
      phase: "Check",
      agentType: "wf-verifier",
      model: "opus",
      effort: "xhigh",
      schema: attackSchema,
    }));
    if (fidelity == null) {
      return {
        error: "round " + round + ": the second checker gave no reply",
        last: last ?? null,
        end: end ?? null,
        same: same ?? null,
      };
    }
    same = fidelity;
    textFaults = fidelity.faults;
    if (attack.verdict === "PASS") {
      if (fidelity.verdict === "PASS") {
        break;
      }
    }
  }
}
return { error: null, last: last ?? null, end: end ?? null, same: same ?? null };
// Generated from /Users/oobi/Documents/issue-laws-work/flows/s5-headers/s5-compile-flow.lang. Change that file, not this one. Checksum 767be18d59e948fdf28168415a24ca78f3c95a6844ac3de5964fe0760ec30c3d.

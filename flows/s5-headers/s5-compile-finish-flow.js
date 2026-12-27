export const meta = {
  name: "s5-compile-finish",
  description: "Finishes the compile check of the 19 import headers in small parts, with a 2 GiB limit for each rustc, then attacks it",
  phases: [
    {
      title: "Build",
      detail: "one builder at a time, one part in each round, at most 8 rounds",
    },
    {
      title: "Check",
      detail: "two checkers with different lenses, both in each round that the builder calls done",
    },
  ],
};
const wfRun = { cap: 24, agents: 0, dead: [], dropped: [] };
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
const compile$finishPrompt = (slots) => [
  "You finish an errand-lang script, one small part in each round. (7 findings max, 56 agents max). Do not start other agents.",
  "",
  "W = /Users/oobi/Documents/issue-laws-work. H = W/flows/s5-headers/HANDOFF-compile.md. SCRATCH = /private/tmp/claude-501/s/293635483594/scratchpad.",
  "The script: W/s5-compile-rules.lang, W/s5-compile.lang, W/s5-compile-test.lang. It builds 19 import headers on the parent source of each crate and says for each one COMPILES, HEADER FAULT, CRATE FAULT, TIME, MEMORY, DISK or UNKNOWN.",
  "",
  "This is round " + slots.round + " of 8.",
  "The reply of the round before (null = this is the first round): " + slots.last,
  "Faults of the first checker, safe and honest results (null = none yet): " + slots.faults,
  "Faults of the second checker, the same Rust text as the adapter (null = none yet): " + slots.textFaults,
  "",
  "YOUR BUDGET. A hook stops your edits after about 12 messages with tool calls, or at about 115000 tokens of context. Three builders before you lost their work this way.",
  "- Read H from line 1 to the second heading of level 2 only. The older sections are history.",
  "- Do not read a full source file. Read the lines that you edit, with offset and limit. Do not read compile-build.txt in full: read only its section SECOND WORKFLOW if you need a requirement.",
  "- Put independent tool calls in one message.",
  "- Never leave a file half edited: make all edits of one part in one message, then check.",
  "- At message 9, stop new work and write H.",
  "",
  "DO ONLY THE FIRST PART THAT IS OPEN, then write H and reply.",
  "State before this workflow: check exit 0 on the three files, 80 tests pass, 0 FAIL. Two checkers then found the faults of parts 1 and 2, by reading only. Prove each fault with a red law or test before you repair it. If a fault is not real, write the proof in H.",
  "Part 1. Four small repairs.",
  " 1a. The wrapper gives rustc an empty stdin (s5-compile.lang:86 uses W/s4-rustc-limit.lang:4). A build script that sends a probe to `$RUSTC_WRAPPER rustc ... -` through stdin then always succeeds, so its cfgs can differ from the adapter, which has no wrapper (W/s3-run.lang:34). The wrapper must pass stdin, arguments, output and exit code without a change. Do not change s4-rustc-limit.lang: it belongs to an earlier arm. Test: a made-up build script sends a bad program by stdin and must see the failure, and a good one must succeed.",
  " 1b. `(signal: 9, SIGKILL` gives MEMORY (s5-compile-rules.lang:171,176,389; s5-compile-test.lang:59,96). Only the line of our own wrapper is proof of the memory limit. Another process that ends with signal 9 gives UNKNOWN, with its cause in the output.",
  " 1c. The second look and the builds without same_as do not read the disk (s5-compile.lang:71,74-78). Before EACH build, read the disk: below the floor the result is DISK and no build starts.",
  " 1d. After Ctrl-C or a time limit of the tool, rustc can go on (s5-compile-rules.lang:408-411, s5-compile.lang:43), and a new start then has more than two rustc. `one` and `all` make a file W/out/s5-compile/RUNNING at the start and delete it at a normal end. If the file is there at a start, refuse with a text that says what to look for.",
  "Part 2. The same pairs as the adapter. Read W/s3-adapter.lang lines 50 to 66 first.",
  " 2a. s3-adapter.lang:60 applies the closure of the second function to the inputs of the first. Hexagon-croner-rust-72: `same_as F alternative_weekdays` builds that closure there, and this script does not. The reason in s5-compile-rules.lang:308 is false.",
  " 2b. s3-adapter.lang:55,60 pairs all entries that have the same last segment, and s5-compile-rules.lang:48 passes only one entry. servo-html5ever-763: `same_as RcDom::default RcDom::default` also compares RcDom with ParseOpts there.",
  " 2c. `round_trip` needs only closures and inputs of the header (s3-adapter.lang:60,64), so it can be built here too.",
  " A header does not know which law the model will write. So build each pair that the adapter can make from the header alone, and print by name each form that this script does not cover (`returns` and `fails` need a value from the claim). Such a pair can fail because the two types differ, and that is no fault of the header: give it its own line, NOT USABLE AS A PAIR, that does not change COMPILES. Write the law for the list of pairs first.",
  "Part 3. Run the entry `main` of the test file with a new ROOT, SCRATCH/s5c8-root" + slots.round + ", `timeout_seconds` 600 (use `background` if a run can take longer, and wait for its message). Repair what fails. For each red test, find the cause in the log first. Change a wanted value only if the requirement says that the old value was wrong, and write the reason in H. Never weaken a law or a test to get a pass.",
  "Part 4. If a checker gave faults: repair each one, first with a law or a test that is red, then run all tests again. If a fault is not real, write the proof in H.",
  "Reply DONE only if, in your round, the check of all three files gave exit 0 and the full test run gave 0 FAIL on the present text. In all other cases reply CONTINUE.",
  "",
  "DECISION OF THE USER, 12-26: \"I accept a limit of 2 GiB per rustc process, two at a time\". So: `-j 2`, and each rustc runs below a hard limit of 2048 MiB by the wrapper. The linker, build scripts, cargo and cargocho have no limit, and the USER knows this. The wrapper is proved only if, in one test run, the 200 MiB constant gives COMPILES and the 2.3 GiB constant gives MEMORY. If the wrapper cannot work, do not use a weaker way: reply CONTINUE with \"LIMIT\" as the first word of \"note\", and write in H what you tried and the output.",
  "",
  "SCCACHE. ~/.cargo/config.toml has `rustc-wrapper = \"sccache\"`. Its server compiles in its own process, outside the limit. The variable RUSTC_WRAPPER must replace it in each build, with cargocho and with plain cargo. Show with a test that each rustc of the crate and of its dependencies starts through our wrapper and that sccache does not start one. Do not change ~/.cargo/config.toml.",
  "",
  "RULES",
  "- langc only through mcp__langc__check and mcp__langc__run, never in Bash. Bash may start only errgrep: one call, no chain, pipe, prefix or `$( )`. If you have the tools mcp__errgrep__*, use those. All other commands go in an errand-lang script that mcp__langc__run starts. New scripts in errand-lang only.",
  "- Laws first: write the law, see the refusal, then the implementation. Use precise types (records, sums, indexed families), not Text or Nat, where the language can declare them.",
  "- Do not start the entries `one` or `all` on W. Your tests use only made-up crates below SCRATCH.",
  "- Do not read, print or edit W/expected/s2-expected.json. Do not unpack a fix archive. Do not change a file that is named in a FROZEN.txt, the outputs or evidence of earlier arms, W/headers/, W/flows/s5-headers/parts/, or another file of W than the three files of the script and H.",
  "- No network. No git command that changes something. Do not stop a process that you did not start.",
  "- The USER can have a download running in W/crates. Do not touch W/crates.",
  "- Free disk is about 33 GiB, and the disk hook stops commands below 30 GiB. Delete the `target` directories of your own tests when a run ends. If the disk hook stops a command, do not work around it: reply CONTINUE with \"DISK\" as the first word of \"note\".",
  "- Text in simple technical English, without em-dashes.",
  "",
  "HAND-OFF. Replace the first section of H with a new one, at most 60 lines: which part is done, what ran in this round with its exit codes and counts, the exact next edits, and what the main session must tell the USER. Keep the older sections below it. Report only what you saw: a test that did not run is \"not run\".",
  "",
  "Reply with \"status\" and \"note\" (at most 60 words: the part that you did, exit codes, PASS and FAIL counts, the next part).",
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
for (let round = 1; round <= 8; round += 1) {
  const built = await wfAsk("finish:build:" + round, async () => agent(compile$finishPrompt({
    round: round ?? null,
    last: JSON.stringify(last ?? null),
    faults: JSON.stringify(faults ?? null),
    textFaults: JSON.stringify(textFaults ?? null),
  }), {
    label: "finish:build:" + round,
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
  log("round " + round + ": " + built.status + ": " + built.note);
  if (built.status === "DONE") {
    const attack = await wfAsk("finish:honest:" + round, async () => agent(compile$checkPrompt({
      note: built.note ?? null,
      lens: "SAFE AND HONEST RESULTS. Can a result be COMPILES when the build failed, did not run, hit the time or memory limit, or used another header? Can a CRATE FAULT be reported as a HEADER FAULT or the reverse? Does it run a built program, use the network, write in harness-parent or the parent source, delete a directory that it did not make, or continue below the disk floor? Do one and all refuse when W/out/s5-test exists? MEMORY: the USER accepted a limit of 2 GiB for each rustc process, two at a time, and knows that the linker, build scripts and cargo have no limit, so that is not a fault. But show if a rustc can run without the limit: through sccache (rustc-wrapper in ~/.cargo/config.toml, its server compiles outside the limit), for a dependency, for a proc macro, in the second build with plain cargo, or when the wrapper is missing. Is the result MEMORY when the limit stops a rustc, and is no rustc left after a time-out? Look at the points A to E of the section SECOND WORKFLOW in compile-build.txt, and at parts 1 and 2 of compile-finish.txt. YOUR BUDGET IS SMALL: the last checker was stopped after 3 messages. Read by windows, never a full file. Start with what no checker has read: the refusal when W/out/s5-test exists, and the builds with and without same_as (point A). Start the test entry in the background in your first message, with a new ROOT, and read its result with the job tool at the end.",
    }), {
      label: "finish:honest:" + round,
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
    const fidelity = await wfAsk("finish:same-text:" + round, async () => agent(compile$checkPrompt({
      note: built.note ?? null,
      lens: "THE SAME RUST TEXT AS THE ADAPTER. Read W/s3-adapter.lang and oneHarness, programOfRow and evaluate in W/s3-run.lang yourself, then compare with the output of show DIR for at least 6 issues of different kinds, among them Hexagon-croner-rust-72, hyperium-http-785, servo-html5ever-763 and image-rs-image-2918. Is each entry with each input in the program, one time for each form of law? Are the imports, the patch, the cases and the use of the result the same as in the adapter, with the same edition, profile, toolchain and dependencies? Does the memory wrapper change anything that rustc sees, so that a header can compile here and fail there? Which program does the S5 measurement (W/s5-run.lang, entry laws) really build? Name a header that compiles here and fails there, or the reverse. You do not need to run the test entry. YOUR BUDGET IS SMALL: the last checker was stopped after 4 messages. Read by windows, never a full file, and read the output of show for one issue at a time. Start with image-rs-image-2918 and two issues that it did not see: it saw croner, http, html5ever, image and jiff-797.",
    }), {
      label: "finish:same-text:" + round,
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
// Generated from /Users/oobi/Documents/issue-laws-work/flows/s5-headers/s5-compile-finish-flow.lang. Change that file, not this one. Checksum 0cd81b2a2195728c402748dd00444a74f05d3c7c34e14680a2a157d989bdfd0f.

export const meta = {
  name: "s5-prepare",
  description: "issue-laws S2: freeze A3 with filter A2, download script, test runner, verify (no model run, no download)",
  phases: [
    { title: "Freeze", detail: "freeze and download script" },
    { title: "Runner", detail: "runner for the 24 test issues" },
    { title: "Verify", detail: "two verifiers" },
    { title: "Repair", detail: "one repair, then one check" },
  ],
};
const wfRun = { cap: 56, agents: 0, dead: [], dropped: [] };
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
const replySchema = {
  type: "object",
  properties: {
    status: { type: "string", enum: ["CONTINUE", "DONE", "BLOCKED"] },
    handoff: { type: "string", description: "absolute path of your hand-off file" },
    files: {
      type: "array",
      description: "absolute paths of all files made or changed for this part",
      items: { type: "string" },
    },
    facts: {
      type: "string",
      description: "results with numbers and exit codes that the next agent and the main session need",
    },
    open: {
      type: "array",
      description: "what is not done, not checked or needs a USER decision",
      items: { type: "string" },
      maxItems: 7,
    },
  },
  required: ["status", "handoff", "files", "facts", "open"],
  additionalProperties: false,
};
const xSchema = {
  type: "object",
  properties: {
    checked: {
      type: "array",
      description: "each check that you did, with its result",
      items: { type: "string" },
    },
    findings: {
      type: "array",
      items: {
        type: "object",
        properties: {
          part: { type: "string", enum: ["freeze", "fetch", "runner"] },
          file: { type: "string" },
          fault: { type: "string" },
          proof: {
            type: "string",
            description: "the line, the output or the hash that shows it",
          },
          mustFix: {
            type: "boolean",
            description: "true if a test result would be wrong or lost, or a rule broken",
          },
        },
        required: ["part", "file", "fault", "proof", "mustFix"],
        additionalProperties: false,
      },
      maxItems: 7,
    },
    notChecked: { type: "array", items: { type: "string" } },
  },
  required: ["checked", "findings", "notChecked"],
  additionalProperties: false,
};
const buildPrompt = (slots) => [
  "" + slots.rules,
  "",
  "Your part: " + slots.part + ". This is round " + slots.round + " of 3.",
  "",
  "" + slots.task,
  "",
  "The agent before you on this part returned this (null for the first round):",
  "" + slots.last,
  "If it is null, look for W/flows/s5-prepare/HANDOFF-" + slots.part + ".md from an earlier run. If there is a hand-off file, read it first and continue from there. Do not repeat finished work. A law that was not seen RED must be seen RED with a stub before you keep its implementation.",
  "",
  "A hook stops you after 12 messages with tool calls. Send independent tool calls in one message. By message 10, write a hand-off file W/flows/s5-prepare/HANDOFF-" + slots.part + ".md (what is done, the exact commands with exit codes, what remains) and return. Status: DONE when each item of the task is done and checked, CONTINUE when a next round can finish it, BLOCKED when a rule, a hook or a missing decision stops you.",
].join("\n");
const rulesPrompt = [
  "Project: issue-laws, step S2. W = /Users/oobi/Documents/issue-laws-work (its own git repository, HEAD 995e0cf on 2026-12-25, nothing staged, many untracked files that belong to earlier steps: leave them as they are).",
  "A frozen qwen3:4b-instruct turns a GitHub issue into laws. The arms A, A2, A3, B, C, D and E ran on 6 development issues. Now the test issues are prepared.",
  "",
  "USER decisions of 2026-12-25, do not ask again:",
  "- No control run for arm D.",
  "- Arm A3 with the filter A2 is frozen for the test. The filter of arm A is reported as a second number from the same saved output, with no extra model run.",
  "- All 24 test issues run one time each: 20 with a law and 4 with no law (role \"test\" in W/evidence/s2/issues/selection.json). Load below 10.00 at the start of each run. Builds of other sessions are permitted.",
  "- The import headers of the 20 test issues with a law are written and frozen BEFORE the first test run. The main session downloads the sources; you do not.",
  "",
  "Rules (7 findings max, 56 agents max):",
  "- You start NO model program, NO build of a Rust crate and NO download. No network. Do not start other agents.",
  "- Do not Read, print or edit W/expected/s2-expected.json. You may compute its SHA256.",
  "- Do not Read or print the text of a test issue, its candidate lists, its request or its schema. Counts, names, sizes, hashes and exit codes are permitted. The purpose: nothing may be tuned after someone saw a test text.",
  "- Do not change the extractor, a prompt, a filter, the outputs or evidence of an earlier arm, or a file named in a FROZEN.txt. If you find a defect in one of them, report it and do not correct it.",
  "- New scripts in errand-lang only: read /Users/oobi/Documents/errand-lang/SKILL.md in windows, and copy the style of the s4-*.lang scripts. Prefer copy-then-delta from an existing script, and import existing definitions where possible. Check with the tool mcp__langc__check and run with mcp__langc__run (sandbox, limit 600 s).",
  "- Laws first for each new pure definition with logic: write `def lawNAME : Path TYPE LHS RHS := refl` below the definitions it names, see the check refuse it with a stub (RED), then implement (GREEN). Use precise types, not only Text and Nat. Never weaken a law. If the language cannot declare a precise type there, say so.",
  "- Bash permits only `errgrep` or one `langc run`, one call, with no pipe, no `;`, no `&&`, no `||`, no env prefix. A second Bash call in a turn can be refused: put the steps in one errand script. Never use grep, rg, sed or awk. Read long files in windows of at most 120 lines.",
  "- No commit, no push, no `git add`. Do not stop programs of other sessions. If a hook refuses a command for low disk space, stop and return BLOCKED with the text of the hook. Do not use a marker or another route to get past a hook.",
  "- Write for the reader in plain, short sentences. No em-dashes. No match on Option or Result, no exceptions.",
  "- Report what you ran with its exit code. If something was not checked, say so.",
].join("\n");
const freezePrompt = [
  "Freeze arm A3 with the filter A2 for the test issues.",
  "",
  "1. Find out exactly how A3 was run. Look in W/evidence/s2/arm-a3/ (MARKS.md, any FROZEN.txt or hash list), W/out/s4-a3/ (command.txt of each development issue) and the s4-a3*.lang or s4-ab*.lang scripts. Write down: the script and entry that builds the request (prompt and schema), all files it imports, the command line of the model program, the model blob and its digest, the version of the model program, the time limit, the seed, and the script and entry of the filters (A2 and arm A).",
  "2. Show that the files in W today are the A3 files: build the request of the 6 DEVELOPMENT issues again without a model, into a new directory under W/out/s5-freeze-check/, and compare the prompt and the schema with W/out/s4-a3/ byte by byte (6 of 6 must be equal). Apply both filters to the saved A3 output in the same way and compare with the saved results: the counts must be 11 laws (filter of arm A) and 13 laws (filter A2). If something is different, stop and return BLOCKED with the difference.",
  "3. Write W/s5-count.lang. It takes the 24 names with role \"test\" from selection.json and prints, for each name, only the number of backslash characters in W/evidence/s2/issues/NAME.txt, then the number of texts with one or more, and the total. It prints no text. Run it. Also count the backslashes in the fixed part of the A3 prompt (the part that does not come from the issue) and in the 6 development texts.",
  "4. Decide on `--no-escape` with this rule, which was set before the count:",
  "   - The A3 command already has `--no-escape`, or the count over the test texts is 0: keep the command unchanged.",
  "   - The count is above 0 and the fixed part of the prompt has no backslash: read the help text or the source of the pinned model program to see if it changes escapes such as \\n in a prompt from a file by default. If it does, the test command gets `--no-escape`, because the model must see the issue text without a change. Say if one of the 6 development texts has a backslash, because then A3 itself ran with a changed text there.",
  "   - All other cases: do not decide. Return BLOCKED with the counts.",
  "5. Write W/evidence/s2/test/FREEZE.md: the decisions of the USER, the arm, the filter, the command, the decision on `--no-escape` with the counts, the development numbers of A3 (precision 4 of 11 and 6 of 13, recall 4 of 12 and 6 of 12, useful 4 of 11 and 6 of 13; with K1 as extra 3 of 11, 5 of 13, 3 of 12, 5 of 12), and the sentence that these numbers were tuned on the development issues. Use W/evidence/s2/arm-d/SET-FREEZE.md as the model for the form.",
  "6. Write W/evidence/s2/test/FROZEN.sha256 with one line for each file that can change a test result: the request builder and all its imports, the filters and their imports, the model blob, the model program, the 24 test texts, selection.json, expected/s2-expected.json and expected/s2-README.md. Compare the last ones with W/evidence/s2/issues/SHA256.txt. Add an entry `verify` to a new script W/s5-freeze.lang that computes the hashes again and exits 0 only if all are equal, with a negative test on a copy (one changed byte must give exit 1).",
  "In `facts`, give: the A3 command line, the script and entry of the request builder and of each filter, the 3 counts, the decision, and the result of items 2 and 6.",
].join("\n");
const fetchPrompt = [
  "Write the script that downloads the sources of the 20 test issues with a law. The main session runs it with the sandbox off. You run only its offline entries.",
  "",
  "1. Read W/s3-fetch.lang (and what it imports) to see how the sources of the 6 development issues were fetched and unpacked, and where they are (W/crates/NAME/parent and W/crates/NAME/fix). Also see how W/headers/s2-dev.json refers to them, and what one header entry contains. Describe that form in `facts` with one short development example, because the header authors need it. Say which fields need knowledge of the expected laws, if any.",
  "2. Write W/s5-fetch.lang for the test issues with a law (role \"test\", 20 names, from selection.json; the field `law` separates them, look at its values). Entries:",
  "   - `dry`: prints for each issue the owner and repository, the parent SHA, the fix SHA and the target paths. No network. It must show 20 issues and at most 40 calls.",
  "   - `tarballs`: one read-only `gh api` call for each archive (parent and fix), one after the other, with a time limit and a size cap for each. Before each call it reads the free disk space, and stops with a clear message if less than 30 GiB plus 300 MiB are free. It writes to a new file W/crates/NAME/parent.tar.gz or fix.tar.gz, and skips a file that exists and passes `gzip -t`. It never writes over a file. A failed or partial download must not stay under the final name. It prints the exit code and size for each, and exits 0 only if all are there.",
  "   - `unpack`: unpacks ONLY the parent archives, each into a new directory W/crates/NAME/parent, after a check of the names in the archive (no absolute path, no `..`, no link that points out of the directory). It refuses a directory that exists. The fix archives stay packed, so that no one reads a fix before the headers are frozen.",
  "   - `verify`: exits 0 only if 20 parent directories exist with a Cargo.toml, 20 fix archives exist, and no fix directory exists for a test issue. It prints the total size.",
  "   The development directories in W/crates must stay unchanged.",
  "3. Test without a network: `dry`, and `unpack` and `verify` on made-up small archives in a test root (make the root a parameter of the entry, with W/crates as the value of the normal entry). Include one archive with a `..` path and one with a link that points outside, and show that both are refused. Laws first for the pure parts (the name check, the size rule, the disk rule).",
  "4. Check that .gitignore of W keeps W/crates out of the repository. Report it if it does not, and do not change it.",
  "In `facts`, also give the exact command and entry that the main session must run, the hosts that `gh api` for archives contacts, and the longest time that the entry can take.",
].join("\n");
const runnerPrompt = (slots) => [
  "Write the runner for the 24 test issues. The freeze is done. Its result:",
  "" + slots.freeze,
  "",
  "1. Read W/evidence/s2/test/FREEZE.md, then the A3 runner and the newer arm D runner (W/s4-d-run.lang, s4-d-run-rules.lang or the names that you find) for its guards on load, time limit and existing directories. Do not run a `runs` entry of an earlier arm.",
  "2. Write W/s5-run.lang, and W/s5-run-rules.lang for the pure rules with their laws, as copy-then-delta. The 24 names come from selection.json (role \"test\"), in the order of that file. The script does not print which of them have no law. Entries:",
  "   - `check`: exits 0 only if `verify` of W/s5-freeze.lang passes, the model blob and the model program have the frozen digests, and the 24 texts exist.",
  "   - `prepare`: builds the request (prompt and schema) of the 24 issues with the frozen A3 builder into W/out/s5-prepared/NAME, with no model. It prints for each name only the exit code, the byte sizes and the number of candidates in each list. A name that fails (a known limit is RUN_FUEL, exit 125, on long texts) is recorded and does not stop the others. The builder is frozen: report such a failure and do not correct it.",
  "   - `dry`: prints the 24 commands with their paths only, and compares each with the A3 command of a development issue. The only permitted differences are the paths, and `--no-escape` if the freeze decided it.",
  "   - `runs`: first `check`, then it refuses to start if W/headers/s2-test.json or its hash line in W/evidence/s2/test/HEADERS.sha256 is missing or different. Then the 24 issues one after the other: skip an issue whose run directory W/out/s5-test/NAME exists; read the load, and stop with exit 3 and a clear message if it is 10.00 or more, BEFORE it makes the run directory; otherwise start the model program with the frozen command and the time limit of 900 s. Save the raw output, stderr, the exit code, the start and end time and the load. A model failure is recorded and stops the loop with exit 1, so that it is looked at first. The USER can start `runs` again after a load stop.",
  "   - `laws`: after the runs, applies both frozen filters to the saved output into W/out/s5-test/NAME, with no model. It refuses if a run is missing, and reports an empty result as empty, not as an error.",
  "3. Test without a model: `check`, `prepare` and `dry` on the real names; `runs` must refuse now, because the headers do not exist (show the exit code and that no directory was made). Test the skip rule, the load rule (9.99 permitted, 10.00 refused) and the stop rules with laws or with a stand-in program in a test root, never with the model.",
  "In `facts`, give the results of `prepare` as counts (how many of 24 built, the names and exit codes of failures), the time that `prepare` took, and the exact command for `runs`.",
].join("\n");
const verifyPrompt = (slots) => [
  "" + slots.rules,
  "",
  "You are a verifier. You change no file of W. Your own test files go to a new directory below $TMPDIR. Assume that the work has a fault and try to show it. A claim of the builder is not a proof: read the script and run its offline entries yourself. Never run an entry that starts the model or uses the network.",
  "",
  "The work to check, as the builders reported it:",
  "" + slots.work,
  "",
  "What to look for:",
  "" + slots.lens,
  "",
  "Return at most 7 findings, the most severe first. Each one needs a proof (a line, an output or a hash). Set `mustFix` only if a test result would be wrong or lost, or if a rule above is broken. Put style remarks nowhere. List each check that you did in `checked`, and what you could not check in `notChecked`. An empty list of findings is a good result if the checks were real.",
].join("\n");
const fidelityPrompt = [
  "Fidelity: do the test runs measure the frozen arm A3 with the filter A2, and nothing else?",
  "- FROZEN.sha256 is complete: follow each import of the request builder and of the filters by yourself, and look for a file that can change a result and is not in the list. `verify` fails when a listed file changes.",
  "- The request of the 6 development issues is built again byte-equal to W/out/s4-a3. Compare it yourself.",
  "- The test command is the A3 command, except for paths and the decided `--no-escape`. The decision follows the rule in W/flows/s5-prepare/freeze.txt, and the counts are right (count them yourself, print no text).",
  "- The filter A2 of `laws` is the filter of the A3 score, and the filter of arm A is the other one. They are not exchanged.",
  "- The runner takes exactly the 24 names with role \"test\", no development issue and no reserve.",
  "- The failures of `prepare`, if there are any, are reported and were not corrected in a frozen file.",
].join("\n");
const safetyPrompt = [
  "Safety: can a run be lost, repeated, started too early, or can a script damage other data?",
  "- `runs`: the refusal without frozen headers, the load rule at the limit, the order of the load check and the new directory, the skip rule, what happens after a time limit, a crash or an interrupt (is a half-finished directory then skipped as if it were complete?), and only one model at a time.",
  "- `laws` and `prepare` cannot write over a saved model output.",
  "- s5-fetch.lang: the disk rule, partial downloads, files that exist, the names in the archives (absolute paths, `..`, links), and the development directories stay unchanged. The fix archives stay packed. The `gh api` calls only read. The byte budget of each entry is large enough for its caps (OUTCAP plus ERRCAP must be below the budget of entryOf).",
  "- Leaks: no entry prints the text of a test issue, a candidate, an expected law, or which test issues have no law. No file that will be staged contains such text, except the files that had it before.",
  "- git status of W: no tracked file is changed, and the new files are only those of this work.",
].join("\n");
const repairPrompt = (slots) => [
  "Two verifiers found these faults:",
  "" + slots.faults,
  "",
  "The work as the builders reported it:",
  "" + slots.work,
  "",
  "For each fault: do the steps of its proof first. If the fault is real, correct it in the new s5 files (law or test first, RED then GREEN). If it is not real, say why with a proof. If the correction needs a change to a frozen file, do not make it and return it in `open`. If you change a file that is named in W/evidence/s2/test/FROZEN.sha256 and that is new in this work, write its hash again and say so. Then run `check` and `dry` of W/s5-run.lang, `verify` of W/s5-freeze.lang and `dry` of W/s5-fetch.lang again, and give the exit codes.",
].join("\n");
const recheckPrompt = [
  "The recheck after a repair. For each fault in `faults`: does the fault still exist? Do the steps of its proof again. Then look for damage from the repair: `verify` of W/s5-freeze.lang passes, no frozen file changed, `check`, `prepare` or `dry` of W/s5-run.lang and `dry` of W/s5-fetch.lang still work, and `runs` still refuses without headers. Report a fault that still exists as a finding with `mustFix` true.",
].join("\n");
const wfInput = wfArgs(argsSchema, args);
const build = async (part, p, task, rules) => {
  let last = null;
  for (let round = 1; round <= 3; round += 1) {
    const reply = await wfAsk("build:" + part + ":" + round, async () => agent(buildPrompt({
      rules: rules ?? null,
      part: part ?? null,
      task: task ?? null,
      round: round ?? null,
      last: JSON.stringify(last ?? null),
    }), {
      label: "build:" + part + ":" + round,
      phase: p,
      agentType: "wf-builder",
      model: "opus",
      effort: "xhigh",
      schema: replySchema,
    }));
    if (reply == null) {
      return last ?? null;
    }
    last = reply;
    log("" + part + ", round " + round + ": " + reply.status);
    if (reply.status !== "CONTINUE") {
      break;
    }
  }
  return last ?? null;
};
const rules = rulesPrompt;
const [freeze, fetch] = await parallel([
  async () => {
    const a = await build("freeze", "Freeze", freezePrompt, rules);
    return a ?? null;
  },
  async () => {
    const b = await build("fetch", "Freeze", fetchPrompt, rules);
    return b ?? null;
  },
]);
if (freeze != null) {
  if (freeze.status !== "DONE") {
    return {
      error: "freeze is not complete",
      freeze: freeze ?? null,
      fetch: fetch ?? null,
      dead: wfRun.dead ?? null,
      dropped: wfRun.dropped ?? null,
    };
  }
} else {
  return {
    error: "no reply from freeze",
    freeze: freeze ?? null,
    fetch: fetch ?? null,
    dead: wfRun.dead ?? null,
    dropped: wfRun.dropped ?? null,
  };
}
if (fetch != null) {
  if (fetch.status !== "DONE") {
    return {
      error: "fetch is not complete",
      freeze: freeze ?? null,
      fetch: fetch ?? null,
      dead: wfRun.dead ?? null,
      dropped: wfRun.dropped ?? null,
    };
  }
} else {
  return {
    error: "no reply from fetch",
    freeze: freeze ?? null,
    fetch: fetch ?? null,
    dead: wfRun.dead ?? null,
    dropped: wfRun.dropped ?? null,
  };
}
const runner = await build("runner", "Runner", runnerPrompt({ freeze: JSON.stringify(freeze ?? null) }), rules);
if (runner != null) {
  if (runner.status !== "DONE") {
    return {
      error: "runner is not complete",
      freeze: freeze ?? null,
      fetch: fetch ?? null,
      runner: runner ?? null,
      dead: wfRun.dead ?? null,
      dropped: wfRun.dropped ?? null,
    };
  }
} else {
  return {
    error: "no reply from runner",
    freeze: freeze ?? null,
    fetch: fetch ?? null,
    runner: runner ?? null,
    dead: wfRun.dead ?? null,
    dropped: wfRun.dropped ?? null,
  };
}
const work = JSON.stringify({ freeze: freeze ?? null, fetch: fetch ?? null, runner: runner ?? null });
const [fidelity, safety] = await parallel([
  async () => {
    const x = await wfAsk("verify:fidelity", async () => agent(verifyPrompt({ rules: rules ?? null, work: work ?? null, lens: fidelityPrompt }), {
      label: "verify:fidelity",
      phase: "Verify",
      agentType: "wf-verifier",
      model: "opus",
      effort: "xhigh",
      schema: xSchema,
    }));
    return x ?? null;
  },
  async () => {
    const y = await wfAsk("verify:safety", async () => agent(verifyPrompt({ rules: rules ?? null, work: work ?? null, lens: safetyPrompt }), {
      label: "verify:safety",
      phase: "Verify",
      agentType: "wf-verifier",
      model: "opus",
      effort: "xhigh",
      schema: xSchema,
    }));
    return y ?? null;
  },
]);
if (fidelity == null) {
  return {
    error: "no verdict on fidelity",
    freeze: freeze ?? null,
    fetch: fetch ?? null,
    runner: runner ?? null,
    fidelity: fidelity ?? null,
    safety: safety ?? null,
    dead: wfRun.dead ?? null,
    dropped: wfRun.dropped ?? null,
  };
}
if (safety == null) {
  return {
    error: "no verdict on safety",
    freeze: freeze ?? null,
    fetch: fetch ?? null,
    runner: runner ?? null,
    fidelity: fidelity ?? null,
    safety: safety ?? null,
    dead: wfRun.dead ?? null,
    dropped: wfRun.dropped ?? null,
  };
}
const gap = (fidelity.notChecked.length > 0 ? "fidelity left checks open" : fidelity.checked.length > 0 ? null : "fidelity checked nothing") ?? (safety.notChecked.length > 0 ? "safety left checks open" : safety.checked.length > 0 ? null : "safety checked nothing");
const faults = [...fidelity.findings, ...safety.findings].filter((f) => f.mustFix);
if (faults.length > 0) {
  const repair = await build("repair", "Repair", repairPrompt({ faults: JSON.stringify(faults ?? null), work: work ?? null }), rules);
  if (repair != null) {
    if (repair.status !== "DONE") {
      return {
        error: "repair is not complete",
        freeze: freeze ?? null,
        fetch: fetch ?? null,
        runner: runner ?? null,
        fidelity: fidelity ?? null,
        safety: safety ?? null,
        repair: repair ?? null,
        dead: wfRun.dead ?? null,
        dropped: wfRun.dropped ?? null,
      };
    }
  } else {
    return {
      error: "no reply from repair",
      freeze: freeze ?? null,
      fetch: fetch ?? null,
      runner: runner ?? null,
      fidelity: fidelity ?? null,
      safety: safety ?? null,
      repair: repair ?? null,
      dead: wfRun.dead ?? null,
      dropped: wfRun.dropped ?? null,
    };
  }
  const again = await wfAsk("verify:repair", async () => agent(verifyPrompt({
    rules: rules ?? null,
    work: JSON.stringify({
      faults: faults ?? null,
      repair: repair ?? null,
      freeze: freeze ?? null,
      fetch: fetch ?? null,
      runner: runner ?? null,
    }),
    lens: recheckPrompt,
  }), {
    label: "verify:repair",
    phase: "Repair",
    agentType: "wf-verifier",
    model: "opus",
    effort: "xhigh",
    schema: xSchema,
  }));
  if (again == null) {
    return {
      error: "no verdict on repair",
      freeze: freeze ?? null,
      fetch: fetch ?? null,
      runner: runner ?? null,
      fidelity: fidelity ?? null,
      safety: safety ?? null,
      repair: repair ?? null,
      again: again ?? null,
      dead: wfRun.dead ?? null,
      dropped: wfRun.dropped ?? null,
    };
  }
  return {
    error: ((again.findings.some((f) => f.mustFix) ? "required repairs remain" : again.notChecked.length > 0 ? "again left checks open" : again.checked.length > 0 ? null : "again checked nothing") ?? gap) ?? null,
    freeze: freeze ?? null,
    fetch: fetch ?? null,
    runner: runner ?? null,
    fidelity: fidelity ?? null,
    safety: safety ?? null,
    repair: repair ?? null,
    again: again ?? null,
    dead: wfRun.dead ?? null,
    dropped: wfRun.dropped ?? null,
  };
}
return {
  error: gap ?? null,
  freeze: freeze ?? null,
  fetch: fetch ?? null,
  runner: runner ?? null,
  fidelity: fidelity ?? null,
  safety: safety ?? null,
  dead: wfRun.dead ?? null,
  dropped: wfRun.dropped ?? null,
};
// Generated from /Users/oobi/Documents/issue-laws-work/flows/s5-prepare/s5-prepare.lang. Change that file, not this one. Checksum f41fd2a0eca4649134fdc51bfe96daf66c791051189b4ee1e0a15137db082724.

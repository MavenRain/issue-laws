export const meta = {
  name: "s5-verify",
  description: "issue-laws S2: five narrow checks of the test runner and the download script (no model run, no download)",
  phases: [{ title: "Verify", detail: "loop, command, download script, requests, laws" }],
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
const aSchema = {
  type: "object",
  properties: {
    complete: {
      type: "boolean",
      description: "true only if each numbered item of the part was done",
    },
    checked: {
      type: "array",
      description: "each check that you did, with its command and exit code",
      items: { type: "string" },
    },
    findings: {
      type: "array",
      items: {
        type: "object",
        properties: {
          file: { type: "string" },
          fault: { type: "string" },
          proof: {
            type: "string",
            description: "the line, the output or the hash that shows it",
          },
          mustFix: {
            type: "boolean",
            description: "true if a test result would be wrong or lost, a file of the USER could be damaged, or a rule is broken",
          },
        },
        required: ["file", "fault", "proof", "mustFix"],
        additionalProperties: false,
      },
      maxItems: 7,
    },
    notChecked: { type: "array", items: { type: "string" } },
  },
  required: ["complete", "checked", "findings", "notChecked"],
  additionalProperties: false,
};
const framePrompt = (slots) => [
  "Project: issue-laws, step S2. W = /Users/oobi/Documents/issue-laws-work (a git repository, HEAD 995e0cf, nothing staged, many untracked files: leave them as they are).",
  "A frozen qwen3:4b-instruct turns GitHub issues into laws. Arm A3 with the filter A2 is frozen for the 24 test issues. The runner (W/s5-run.lang) and the download script (W/s5-fetch.lang) are written. The first verifiers were stopped by a budget hook, so the reports of the builders are claims that nobody checked. You check ONE narrow part (7 findings max, 56 agents max; do not start other agents). Try to show that the part is wrong. No finding is a good result only if you did the check.",
  "",
  "Rules:",
  "- Work economically: a hook stops you at about 100,000 tokens of context or after a few Bash calls. Do not read a file that your part does not name. Do not read hand-off files. Read at most 300 lines in total, in windows. Do the check with a script early, not after long reading.",
  "- W is READ-ONLY for you, except paths that your part names. Your own scripts and test sites go below $TMPDIR or /private/tmp/claude-501/s/159953758663/scratchpad/" + slots.part + ". If you find a defect, report it with proof and do not correct it: the files are frozen by hash.",
  "- No model program (llama-completion must never start, also not with --help), no Rust build, no download, no network, no `git add`, no commit.",
  "- Do not Read, print or edit W/expected/s2-expected.json. Do not print the text of a test issue, a prompt, a schema or a candidate list of a test issue. Counts, names, sizes, hashes and exit codes are permitted. Never start the entry `forms` of s5-run.lang by hand. Never start the entries `tarballs` or `one` of s5-fetch.lang. Never start the entry `runs` of s5-run.lang.",
  "- Write new scripts in errand-lang only. Example of the style with processes: /private/tmp/claude-501/s/159953758663/scratchpad/step0.lang (35 lines). Read that first. Check with mcp__langc__check, run with mcp__langc__run, never langc in Bash. For Bash only one `errgrep` call. Never use grep, rg, sed or awk. No `;`, `&&`, `||`, pipe or env prefix in Bash.",
  "- If a hook refuses a call for low disk space or budget, do not go around it. Stop, and return what you have, with the text of the hook in notChecked.",
  "- Plain, short sentences. No em-dashes. Give each check with its command and exit code. State clearly what you did not check.",
  "",
  "Your part: " + slots.part + ".",
  "" + slots.task,
].join("\n");
const loadPrompt = [
  "The loop of 24 runs, with a stand-in and never with the model.",
  "1. Read only the definitions `runAll`, `fakeRequest`, `trial` and `trialIn` in W/s5-run.lang (find them with one errgrep) and what you need to call them.",
  "2. Write a script in your scratch directory that imports them by absolute path and starts `runAll` with 24 made-up names and a stand-in command that writes about 200,000 bytes to stdout and 20,000 bytes to stderr, in a test site below your scratch directory, with a load value that permits a start. A real output has at most 900 tokens, so 200,000 bytes is a hard case.",
  "3. Show: the exit code; that all 24 directories have run.txt and the full output (byte sizes); the time. The question is if langc reaches its step limit (RUN_FUEL, exit 125) or a byte cap in the middle of the loop, so that a run directory has no run.txt and a real run is lost. If 200,000 bytes fails, find by halving a size that passes and report both sizes. Also test 24 names with 5,000 bytes.",
  "4. Repeat with a stand-in that fails (exit 1) for name 13: the loop must stop with exit 1, and name 13 must have a run.txt with the exit code, and names 14 to 24 must have no directory.",
  "5. Repeat with a stand-in that takes longer than a short time limit, if the limit is a parameter of runAll. If it is not, say so.",
].join("\n");
const commandPrompt = [
  "The model command and the option --no-escape.",
  "1. Compare the frozen test command (print it with the entry `dry` of W/s5-run.lang) with all 6 files W/out/s4-a3/NAME/command.txt of the development issues. The only permitted differences: the paths of the run directory, and `--no-escape` after `--no-display-prompt`. Name the 6 issues that you compared.",
  "2. Show that the installed program knows the option, without a start of it: search the library that llama-completion loads (/opt/homebrew/bin/llama-completion is a link; the library is libllama-common.1.dylib of the same Homebrew version; find the real path with `/usr/bin/readlink` or `/bin/ls -l` in a script, and use `/usr/bin/otool -L` for the loaded libraries) for the exact text `--no-escape`, and for `--no-display-prompt` and `-jf` as positive controls, and for `--no-escapee` as a negative control. Use `/usr/bin/strings -a` with a cap, or errgrep on the file. If the program does not know the option, the first run fails and its directory is used, so this is important.",
  "3. Are the program and each library below /opt/homebrew that otool shows named in W/evidence/s2/test/FROZEN.sha256? List what is missing. A Homebrew upgrade between two runs would change the arm.",
  "4. Your own count of backslashes in the 24 test texts and the 6 development texts: find the texts through W/s5-count.lang (which files it reads), then count the bytes with your own method (for example `/usr/bin/tr -cd` with a backslash, then `/usr/bin/wc -c`). Claimed: 45 in 5 test texts, 0 in the development texts. Print counts and names only.",
  "5. In llama.cpp the option `--escape` is on by default and changes \\n, \\t, \\\\ and similar in the prompt. Say if the decision for `--no-escape` agrees with that and with the 0 count of the development prompts.",
].join("\n");
const fetchPrompt = [
  "The download script. The USER will start `tarballs` outside the sandbox, with the network and with the GitHub login of the USER, so read this code as a security review.",
  "1. Read W/s5-fetch.lang completely (this is the one file that you read in full, in windows of 120 lines). List every program that it starts with its arguments, separately for `dry`, `tarballs` (with its child entry), `unpack` and `verify`.",
  "2. `tarballs`: is each `gh api` call a GET for repos/OWNER/REPO/tarball/SHA, with OWNER, REPO and SHA only from W/evidence/s2/issues/selection.json and checked for their form? Can a value in that file change the command (an option that starts with `-`, a `/..`, a space)? Is anything written outside W/crates/NAME? Can an existing file or a development directory in W/crates be written over, moved or deleted? Can a partial download stay under a final name? Does it stop below 30 GiB plus 300 MiB of free disk?",
  "3. `unpack`: which `rm`, `mv` or `tar` calls exist, and can one of them touch a path that this step did not make? Try to get past the name and link checks: a name with a newline, a link whose target is `a/../../x`, a directory that is a link and then a file below it, a second top directory with another name, a name that starts with `-`. For at least three of these make a real small archive in a test root below your scratch directory (read how W/s5-fetch-test.lang makes them, one window of 80 lines) and run the entry `unpackAt` on it. Give the exit codes and show if something was written outside the test root.",
  "4. Start `dry` (offline): 20 issues, 40 calls, target paths all below W/crates. Compare the 20 names with the role \"test\" and `law` true entries in selection.json, with /usr/bin/jq in a script.",
  "5. Give a verdict: is it safe that the USER starts `tarballs` as it is? Yes or no, with the reason.",
].join("\n");
const requestsPrompt = [
  "The 24 prepared requests and the frozen lists.",
  "1. In W/out/s5-prepared there must be exactly 24 directories, equal to the names (id with `/` and `#` changed to `-`) of the entries with role \"test\" in W/evidence/s2/issues/selection.json. Use /usr/bin/jq in a script. Show also: 20 with `law` true and 4 with false (counts only, do not print which), and no entry with role \"dev\" or \"reserve\" among them.",
  "2. For each of the 24: status.txt is `exit 0`; schema.json is valid JSON (`/usr/bin/jq -e type`, exit code only); prompt.txt is not empty; SHA256.txt agrees with the files (`/usr/bin/shasum -a 256 -c`, run in the right directory). Give the smallest and the largest prompt size in bytes. Context is 8192 tokens and 900 are for the output: if a prompt is larger than about 25,000 bytes, say so, because it can be too long.",
  "3. Is the whole issue text in the prompt? For each of the 24, compare without a print: the issue text file (find where through W/s5-count.lang) against prompt.txt, line by line, after the change that `sanitize` and `numbered` in W/issue-laws.lang make (read only these two definitions). Report the number of text lines that the prompt does not contain, for each name, and the reason if it is known (for example a cut at a size limit).",
  "4. Run `/usr/bin/shasum -a 256 -c` directly on W/evidence/s2/test/FROZEN.sha256 and W/evidence/s2/test/RUNNER.sha256. Report failures. Compare each list's line count and SHA256 with W/evidence/s2/test/FREEZE.md.",
  "5. Make a request again by another path: for two development issues compare W/out/s5-freeze-check/requests/NAME with W/out/s4-a3/NAME (prompt.txt and schema.json, /usr/bin/cmp).",
].join("\n");
const mutatePrompt = [
  "How strong are the laws of the runner rules? The tool `repair-mutate` gave exit 2 (\"cannot freeze Errand imports\") on W/s5-run-rules.lang, so no mutant was tested.",
  "1. Read W/s5-run-rules.lang (the pure rules and laws; the names are startAct, usedAct, blocksRuns, covers, requestFiles, with lawStart, lawBlocks, lawCovers, lawRequestFiles). Read the usage of the tool with `repair-mutate --help` inside an errand script.",
  "2. Make a copy project in your scratch directory: the rules file and every file that it imports, with relative import paths in the copies in place of the absolute ones, and one caller file. Then run, inside an errand script, `/Users/oobi/.local/bin/repair-mutate --errand /Users/oobi/.local/bin/langc --project ROOT --entry CALLER --file FILE --def NAME --law LAW` with FILE and CALLER relative to ROOT, for each definition with every law that covers it. Exit 0 means all mutants are killed, 1 means survivors, 2 means no result.",
  "3. For each survivor decide from the requirement (below) if a law case is missing or if the change makes no difference. Do not change W. Give the exact missing case.",
  "4. If the tool still gives exit 2, do it by hand on copies: change the load limit test (less than to less than or equal), exchange the order of the tests in startAct, and give the wrong action for \"directory exists, run.txt missing or empty\". Run the check on each copy. Each must be refused with PATH_END.",
  "Requirement: a run starts only if the load is below 10.00 (9.99 permitted, 10.00 refused). An unreadable load refuses. An issue whose directory has a run.txt with content is skipped. A directory with no run.txt, or an empty one, stops everything with exit 1 before any new directory is made, also if the directory belongs to a later issue. A load stop has exit 3 and makes no directory.",
].join("\n");
const wfInput = wfArgs(argsSchema, args);
const [load, command, fetch, requests, mutate] = await parallel([
  async () => {
    const a = await wfAsk("verify:load", async () => agent(framePrompt({ part: "load", task: loadPrompt }), {
      label: "verify:load",
      phase: "Verify",
      agentType: "wf-builder",
      model: "opus",
      effort: "xhigh",
      schema: aSchema,
    }));
    return a ?? null;
  },
  async () => {
    const b = await wfAsk("verify:command", async () => agent(framePrompt({ part: "command", task: commandPrompt }), {
      label: "verify:command",
      phase: "Verify",
      agentType: "wf-builder",
      model: "opus",
      effort: "xhigh",
      schema: aSchema,
    }));
    return b ?? null;
  },
  async () => {
    const c = await wfAsk("verify:fetch", async () => agent(framePrompt({ part: "fetch", task: fetchPrompt }), {
      label: "verify:fetch",
      phase: "Verify",
      agentType: "wf-builder",
      model: "opus",
      effort: "xhigh",
      schema: aSchema,
    }));
    return c ?? null;
  },
  async () => {
    const d = await wfAsk("verify:requests", async () => agent(framePrompt({ part: "requests", task: requestsPrompt }), {
      label: "verify:requests",
      phase: "Verify",
      agentType: "wf-builder",
      model: "opus",
      effort: "xhigh",
      schema: aSchema,
    }));
    return d ?? null;
  },
  async () => {
    const e = await wfAsk("verify:mutate", async () => agent(framePrompt({ part: "mutate", task: mutatePrompt }), {
      label: "verify:mutate",
      phase: "Verify",
      agentType: "wf-builder",
      model: "opus",
      effort: "xhigh",
      schema: aSchema,
    }));
    return e ?? null;
  },
]);
return {
  load: load ?? null,
  command: command ?? null,
  fetch: fetch ?? null,
  requests: requests ?? null,
  mutate: mutate ?? null,
  dead: wfRun.dead ?? null,
  dropped: wfRun.dropped ?? null,
};
// Generated from /Users/oobi/Documents/issue-laws-work/flows/s5-verify/s5-verify.lang. Change that file, not this one. Checksum 1078dc0fabc42d14ccd07d3d23b995f2843af2bd2d5910c3cde78819a7ceb294.

# template-next-seo — agent guide

Operating contract for any AI agent editing this repo; read it in full before the first change. One canonical place per fact: rules live here, versions in `package.json` and the stack table of `.cursor/brain/PROJECT_CONTEXT.md`, the why in `.cursor/brain/DECISIONS.md`, the file map in `.cursor/brain/MAP.md`. **Code is ground truth:** if a line here conflicts with the code, follow the code and fix or flag the line in the same session. A pointer names a path and the symbol in it, never a line number: `docs:check` fails `path:12`. Cursor and Codex load this file natively and Claude Code through `CLAUDE.md`: edit THIS file, never the shim.

## Stack

SEO-first Next.js App Router **template, not a shipped product** (§ Danger zones): next-intl SSR under `[locale]`, FSD layers, a static + nonce CSP split, Upstash-ready rate limiting, a forkable scaffold. Node ≥ 24.15 (the lockfile's floor, held by `scripts/check-engines-floor.mjs`) and npm ≥ 11.10 (the first npm that reads `min-release-age`; `engine-strict` refuses an older one); the default `build` is `next build --webpack`. The installed Next ships its own docs in `node_modules/next/dist/docs/`: read the relevant guide before Next-specific code (`agentRules: false` keeps `next dev` from writing a copy of this pointer into this file).

## Invariants (do not violate)

1. **Scope lock.** Change only what the task requires: no "while I'm here" edits, no opportunistic refactors, no new abstraction for a single use site.
2. **One task = one commit,** Conventional Commits, subject ≤ 96 chars, no `Co-authored-by`, never `--no-verify`. Never push to `master` or force-push a shared branch: branch, gate, PR.
3. **The gate is tiered by moment, and it is defined in exactly one place:** § Commands (exact) › _The tier law_. This invariant is a pointer, not a copy; nothing is restated here.
4. **English only** in code, comments, commits and docs. Chat may be Russian; the repo is not.
5. **Locale set stays `['en']`** until the caller explicitly asks to expand it (`README.md` § Adding Languages).
6. **Zero warnings, no silencing.** `eslint --max-warnings 0`; `oxlint --deny-warnings`: never downgrade, silence or `eslint-disable` a rule to go green; raise it with the caller. Guards: `eslint-comments` (a reason on every suppression), `ban-ts-comment`, `strictTypeChecked`. The complexity thresholds in `eslint.config.js` sit above the measured ceiling: a hit means new drift, so split the function; raising a number needs a fresh measurement and a `DECISIONS.md` entry.
7. **Security surface is frozen** unless the task is explicitly security work: CSP directives in `next.config.ts`, the nonce pipeline in `proxy.ts`, the rate-limit matcher, COOP/CORP. `.claude/settings.json` asks before any edit of `next.config.ts` or `proxy.ts`.
8. **Template scaffolding is protected** (§ Danger zones).
9. **Explicit in/out contracts.** Components, hooks and handlers declare their output: `FunctionComponent<Props>`, an explicit return type, `Promise<ReactElement>` / `Promise<NextResponse>` for RSC and route entries (`explicit-function-return-type`); interface callbacks use property style (`method-signature-style`).

## Commands (exact)

Slash commands in `.claude/commands/` (shims in `.cursor/commands/`): `/onboard` orient and VERIFY the brain against the code · `/feat` reuse check → scope → plan → test-first → gate · `/test` corner cases at integration seams · `/review` leaks, security, bug hunt · `/docs` bring this file and the brain back in line with the code. A `# [<role>]` at the start of a comment says which role of the tier law the command plays.

```bash
npm run verify:iter         # [iterate command] the seconds-long check, run per change
npm run verify:measure      # [measure command] build + look; `-- e2e/<f>.spec.ts` for one prod-mode spec
npm run e2e:one -- <spec>   # [single-spec command] one Playwright spec on a FREE port, through the tracer
npm run test:one -- <file>  # [single-test command] one unit test file, through the tracer (not around it)
npm run red-first           # do the changed tests fail by assertion on the base source; `-- --base <ref>`; a drill-down, not a gate step
npm run probe -- <route> [widths]  # [probe command] render, screenshot per width, print measured quantities
npm run verify:push         # [push command] what pre-push runs: phase-aware (see gate-tiers.json / invariant 3)
npm run trace:report        # [trace report command] findings from .gate-trace.log (forbidden moments, budgets, worktrees), then the last 20 pushes
npm run docs:check          # [docs-drift command] mechanical doc drift: paths against the files git lists, line pointers, the DECISIONS shape, the gate chain view with its strict flags, any retelling or composition of it (pre-commit when docs are staged and inside verify; weekly CI adds --weekly)
npm run fix                 # [fix command] the one remedy: repo-wide autofix, then format
npm run verify              # [gate command] THE offline gate (alias of verify:enterprise): the push/CI chain, not a desk tool
npm run verify:ci           # [CI gate command] what a Dependabot pull request runs in CI; the push runs it inside the whole gate
npm run bench:verify        # [bench command] times the gate stage by stage; `-- --run <script>` runs a script's steps as the push does
# What the law leaves to this table (one line each, no role tag):
# worker cap: vitest `--maxWorkers=2`; Playwright `--workers=2`
# `verify:full` is the whole gate the phase-1 push runs; by hand it covers chromium only, so a run on every engine is `GATE_PHASE=full git push`
# re-run after a red push: name the failed spec files; Playwright's `--last-failed` also re-runs the tests a capped run never reached, so use it only on a red that finished under the cap; vitest has no such record
# directory option for a lane that does not `cd`: `npm run --prefix <dir> <script>`; the gate trace log: `.gate-trace.log` (gitignored)
```

Every other script, one line each: `README.md` § Commands. The step runner keeps every step's full output in `.gate-logs/` and prints one line per green step; a red step prints at most 12 failure lines and `full log: <path>`. The stages each gate script runs: `scripts/gate-tiers.json` (`checks.<name>.chain`). After cloning run `npm run prepare` once (`.npmrc` disables lifecycle scripts, so husky does not install itself, and `verify:iter` and `verify` fail loudly without hooks because a push from such a clone runs no gate; `min-release-age=3` is a dependency cooldown in DAYS, so an urgent new package needs `--min-release-age=0`; the lockfile obeys it too: `npm run lock:age` (a network-bound check) fails a changed `name@version` younger than the cooldown. Prefer waiting it out. An agent never runs the `--min-release-age=0` install and never edits `scripts/lock-age-allowlist.json` (an agent's classifier refuses both); the operator runs the bypass install and lists the row: a reason, and an expiry no later than the day the version is old enough on its own) and copy `.env.example` (`scripts/check-build-env.mjs` names the fix when the production build lacks `NEXT_PUBLIC_APP_URL`). Generate the route types once before the first commit too (`npx next typegen`): a fresh clone lacks the types of `next/root-params`, so the first commit that stages a file importing it fails with `no-unsafe-*` errors until then.

<!-- shared-harness:begin -->
<!-- Synced from the gatelaw kit; the same in every repository. It names command roles, never commands: stack facts live in `scripts/gate-tiers.json`. -->

### The tier law - the one place it lives

Every other file points here and restates nothing; `scripts/docs-check.mjs` flags a restatement.
`scripts/gate-tiers.json` is the machine-readable form (scripts expected and forbidden per moment, budgets,
phase, the stages of each gate script); where this text and that file disagree, the file wins and the
text is fixed in the same commit.

**Command roles.** The law names what a command is for, never the command. The repo's command table (the
fenced list in `AGENTS.md` outside this block) tags each line `# [<role>]` and holds each runner's flags.
A role marked optional may have no row. The roles:

- **iterate command** - the seconds-long check, per change.
- **measure command** (optional) - builds and looks at a rendered result.
- **probe command** (optional) - renders a route and prints measured quantities.
- **single-spec command** (optional) - one browser spec on a free port, through the tracer.
- **single-test command** - one unit test file, through the tracer.
- **fix command** - the remedy: autofix, then format.
- **push command** (optional) - what the pre-push hook runs, where that is a script of its own.
- **gate command** - every offline check; not a desk tool.
- **CI gate command** - what a Dependabot pull request runs in CI; the push runs it as a part of the whole gate from phase 1.
- **docs-drift command** - mechanical doc drift: paths, scripts, versions, the chain view.
- **bench command** (optional) - the gate step by step, with timings.
- **trace report command** - findings from the gate trace log.

**Four moments, and one that is not a gate.**

- **Iterate** - per change, seconds: the iterate command, then the single-test command on each test file
  the change touched or added, never the suite; where it touches a surface with its own browser spec, that
  one spec through the single-spec command. A command that takes a file list runs
  nothing, and says so, when the list is empty.
- **Measure** - when only a rendered result can answer: the measure or the probe command. Legal at any time, in any lane. Measuring is not verifying: it runs no
  lint, no types, no tests.
- **Commit** - the pre-commit hook owns it: staged autofix, the TDD sibling gate, then the docs-drift check on
  staged docs. Nothing to run by hand. A commit body or footer line over 100 characters is rejected (the header
  cap is 96): wrap the body.
- **Push** - the pre-push hook runs the gate once, never shortened by what the diff touched. Where the repo
  has heavy stages (those that need a build), phase 0 (before the first deploy) runs the offline checks
  and skips them; phase 1 (from the first deploy) runs the whole gate: the CI gate command plus every stage
  the repo marks push-only (the dev-server smoke, every browser engine, an explicit worker cap on each
  browser stage). A skipped stage is printed, never silent; flip the phase in one commit at the first
  deploy. A repo whose gate has no heavy stage runs the CI gate command at push, and
  `gate-tiers.json` records that a phase switch would gate nothing. With no remote, the lead hand-runs the push
  chain once per slice on the main checkout; an implementer never does.
- **CI** - solo CI. The push is the full gate, so a pull request into the
  default branch runs one job, `build`: install from the lock file, the production build, the bundle budget
  where the repo has one, and the secret scan over the whole history. A Dependabot
  pull request never passes a push: it runs the CI gate command instead of `build`. Nothing runs on a push to the
  default branch, there is no release automation, the weekly scans (security, docs, mutation) stay
  scheduled, and the checks on a pull request's own files run when it changes them: the workflow audit, and
  gate integrity for a gate file. At phase 0 `build` is the only production build check. A heavier CI needs a
  measured reason in `DECISIONS.md`.

**Prohibitions.** An implementer or a reviewer never runs the gate command, a fuller variant of it, a
production build or a browser suite by hand: the full chain belongs to the push hook (and, for a Dependabot
pull request, CI). Parallel lanes never run
heavy stages: heavy work serialises at the push. A single script run alone is a drill-down on a known
failure, not a moment. Every test command names a worker cap. A lane starts nothing heavy while the 1-minute load average is at or above the core
count (`nproc` or `sysctl -n hw.ncpu`); the heavy gate entries wait for it themselves (`scripts/wait-for-load.mjs`: exit 75 if
the machine stays loaded, `GATE_START_LOADED=1` starts anyway).

**A red push costs one fix, not another round of the whole gate.** A browser suite stops after a capped
number of failures. After a red push, fix the
cause, rebuild only when the failing stage runs against a build, re-run the failed spec files until they
pass, then push again: the push still runs the whole gate and reaches what the cap stopped short of. A
runner's re-run-the-failed record can hold tests the capped run never reached: use it only after a red
that finished under the cap. This re-run is the one sanctioned hand-run of a build or of browser tests; it
never replaces the push.

**What earns a browser test.** The suite is counted in invariants, not screens: a new route or component
earns a browser test only when it brings an invariant no existing spec measures (a different layout shell,
an engine-dependent behaviour, the first flow of a class). Everything else is a unit test with the network
mocked, run at iterate. The ceiling is `suites` in `scripts/gate-tiers.json`; it moves on a measurement,
never on habit.

**The gate command is a strict superset of the offline checks CI runs**. A new check goes into the script, never only into the workflow file.

**A cache is not a verdict.** A cached result is valid only when its key holds everything the verdict reads
(for a formatter: the file, its options, the tool version); type-aware lint reads other files, so it
runs uncached in the gate command and in CI.

**Every gate run is traced**; `scripts/trace-report.mjs` turns the log into findings. Silence is a failure: a push that printed no gate
output ran no gate. A line that starts with `ACT` asks a person to act; the
push prints it on every run until that is done.

**Ports.** A busy port means move, never kill a server you did not start: a script behind the free-port
wrapper takes the next free port, a pinned port fails while busy. Only the push gate clears
its own port.

### Lanes - who runs what

- **Implementer subagent.** Works in a hand-made `git worktree` outside the repo directory, on its own port,
  with its own dependency tree or tool cache; iterate and measure only, the gate never runs from a
  worktree. The lead checks the branch out in the main checkout and pushes from there. A lane uses `git -C <dir>`, not `cd`. Lane rules: `.cursor/templates/LANE.md`.
- **Delegated agent (hosted or remote).** Gets a fully specified issue (`.github/ISSUE_TEMPLATE/agent-task.yml`
  where the repo ships it), works on its own branch and opens a draft pull request. Task class: verifiable
  by the gate, under ~400 changed lines, nothing on the mandatory-human-review list.
- **Review, any lane.** The diff plus the iterate command, never a re-run of the gate; the findings are
  correctness, test strength, security, readability. A non-author human approves; for a sole owner the owner's read of the diff is the review, the required checks and the local gate are the barrier, and the ruleset requires no approving review, as an author cannot approve their own PR. A gate or suppression
  change stays red until a reviewer adds the `gate-change` label, never the author
  (`scripts/check-gate-integrity.mjs` lists the change).
- **What an agent may not do:** read .env files but the example, force push (a `+branch` refspec too), `--no-verify` or `-n` on a commit, `--no-verify` on a push, `git reset --hard`,
  `git clean -f`, edit the file that holds the agent-side limits, or edit a gate file without asking first.
  A deny rule is no security boundary (`sh -c`, a full binary
  path, `grep -r` walk past it), the required check on the default branch is.

### Before code - spec and plan

Work of two or more slices, or work that touches a `SKELETONS.md` danger zone, gets `SPEC.md` (what and
why) and `PLAN.md` (how, in 2-7 slices each under ~400 changed lines) under `.cursor/<feature-slug>/`
before the first edit; copy both from `.cursor/templates/`. Approval is the review of the pull
request that adds them (see Review), never a phrase in a chat. `/feat` starts from the plan. Work that fits one slice
needs no files: its acceptance criteria, as Given / When / Then, open the pull request description, and
that review is the approval.

<!-- shared-harness:end -->

## Version holds (do not "fix" by bumping)

`scripts/version-holds.json` is the register (range, reason, lift condition, evidence); `scripts/check-version-holds.mjs` runs in `verify` and fails a bump past a hold, a hold without its Dependabot `ignore`, and a hold on an absent package. One line per hold:

- `vitest`, `@vitest/coverage-v8` stay `<5`: the Stryker vitest runner kills 0 of 48 mutants under vitest 5; `typescript` stays `<6.1`: `typescript-eslint` peers `<6.1.0`, and a bump to 7 breaks `npm install` and `npm ci` with ERESOLVE.
- `eslint`, `@eslint/js` stay `<11`: three plugins still peer ESLint `^9`, bridged by the `$eslint` entries in `overrides` (keep them; no `--legacy-peer-deps`); `settings.react.version` stays a literal, never `'detect'`.
- `@types/node` stays `<25`: the types match `engines.node >=24`; `oxlint` tilde-tracks `eslint-plugin-oxlint` (lockstep releases).
- `overrides` in `package.json` are security floors WITH a major cap (`">=fixed <next-major"`): never remove one to quiet npm, never write one uncapped (`DECISIONS.md` § Advisory exceptions).

## Architecture and contracts

- **FSD, one-way imports:** `app → features → entities → shared`, absolute `@/*` imports, no deep relative paths across layers, no circular barrels. Reuse first: search for an existing equivalent before creating one, and match the surrounding file. Map: `.cursor/brain/MAP.md`.
- **Content and rendering:** anything that renders authored copy is proven against content it has not seen (`minimal` / `typical` / `long` / `unbroken` text, `none` / `one` / `many` collections). Add the case as a `test.step` or an extra assertion in the existing test, never a new `test(` (the suite ceiling in `gate-tiers.json` counts those calls). Engines disagree about layout, so measure (`CROSS_BROWSER=1`), never predict (`DECISIONS.md` § Content variance, § Cross-engine coverage).
- **i18n (next-intl SSR):** `messages/<locale>.json` is the only message source. Every page and layout narrows the route param with `requireLocale()` from `@/i18n/request-locale`; the locale reaches `i18n/request.ts` through `next/root-params`, because `app/[locale]/layout.tsx` is the root layout (no layout file sits directly under `app/`), so no entry pins it. A Server Action, a Route Handler and a metadata image cannot read root params: they pass the locale, `getTranslations({ locale })` (the example form sends it and the action validates it). The locale layout owns `title.default` + `title.template` (Next applies a template only to the segments below it), so a page at the locale root states its whole title in `buildPageMetadata`: do not move the template down.
- **Security:** the static document CSP lives in `next.config.ts` `headers()`, the nonce CSP with `strict-dynamic` in `proxy.ts` for its matcher. `proxy.ts` composes next-intl, nonce CSP, rate limit and the `/dev` production gate in a fixed order: do not reorder, and add no branch BEFORE the rate limiter (it gates on `isApi || isServerAction`). Matcher coverage is the only guarantee a route is throttled. COOP/CORP `same-origin` may break OAuth popups: use same-tab redirects. **Never commit keys or configuration values, public ones (`NEXT_PUBLIC_*`, a Firebase web config) included:** `.env.example` placeholders only, real values in the deploy platform's secret store and GitHub Secrets (`NEXT_PUBLIC_*` is inlined into the client bundle, so treat it as world-readable, which is still no reason to commit it). Detail: `.cursor/brain/SKELETONS.md`.

## Danger zones

- **`next.config.ts`:** the custom webpack `splitChunks` breaks under `next build` without `--webpack`; its import graph is alias-free (Next loads the config before any `@/` alias exists, so use relative imports only, or the build fails with `Cannot find module`).
- **`app/[locale]/*`:** `app/[locale]/layout.tsx` is the root layout. A layout placed above it (a layout file directly under `app/`) becomes the root layout instead, `locale` stops being a root param, and `i18n/request.ts` no longer resolves it.
- **Template scaffolding** (every site is marked `// Template scaffolding`; the list with mitigations: `.cursor/brain/SKELETONS.md` § "Template scaffolding") is load-bearing: strip it only when the caller says "this is now my MVP".
- **Machine-agnostic configs:** no absolute local paths in committed configs (keep `i18next.i18nPaths` relative: `messages,i18n`), and no DURATION measured on one machine: the push budget in `scripts/gate-tiers.json` holds a ratio and a sample size, never seconds.

## Out of scope (ask before touching)

Locales or `routing.defaultLocale`; CSP, the nonce pipeline, the rate-limit matcher, COOP/CORP; `engines.node` or `.npmrc` hardening flags; anything tagged `// Template scaffolding` or in the README restore playbook; analytics or telemetry vendors, or `app/api/vitals` beyond logging; the default bundler (webpack ↔ Turbopack); weakening the gate, a lint severity or a coverage threshold to get green. When unsure, state the intent and wait: "I don't know" beats guessing.

## Pull requests, brain docs, replies

- **Changes reach `master` through a pull request:** branch, push, open a PR, merge when CI is green. Here `master` carries a ruleset (`.github/ruleset.json`); in a FORK settings do not travel, so a direct push is unprotected until you switch the rules on (`README.md` § What your fork does not inherit).
- **Brain docs, read on demand and never `@`-imported:** start at `.cursor/brain/READING_INDEX.md` (situation → the files that answer it), then `PROJECT_CONTEXT.md` (purpose, stack table), `MAP.md`, `SKELETONS.md` (danger zones), `VERIFICATION.md` (the mechanics, the phase table, what to run per change), `DECISIONS.md` (the why, one entry per decision). Check the work is still needed (`git log --oneline -15` and one grep), LOOK with `npm run probe` before inferring pixels, and name the files when you dispatch work to another agent. Which tool reads which file: § The tier law › Lanes › _Two tools, one file_.
- **Replies:** end non-trivial work with `Confidence: HIGH | MEDIUM | LOW — reason`, cite `path/to/file.ts:LINE` for code claims, prefer editing to creating, no emojis unless asked.
- **Maintaining this file:** add a rule when the same mistake happens twice, one line tied to the observed failure; prune stale lines; keep it at most 200 lines (`docs:check` fails above that); depth lives in `.cursor/brain/`.

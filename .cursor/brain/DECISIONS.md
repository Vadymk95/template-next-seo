# DECISIONS — template-next-seo

Why things are the way they are, one entry per decision. History lives in `git log -p -- .cursor/brain/DECISIONS.md` and the linked PRs: a wrong, superseded or dead decision is deleted from here, not archived. Each entry has one row in the index below and holds at most 30 lines after its heading (`docs:check` holds both): context, decision, consequences, status, evidence link. A decision a guard enforces names the guard and is stated once. The law itself is in `AGENTS.md`.

| Decision | Date | Status |
| --- | --- | --- |
| Remote CI is one short build job and the push is the whole gate | 2026-12 | in force |
| Test environment follows the file extension: node for `.ts` and scripts, jsdom for `.tsx` | 2026-12 | in force |
| The gate's build skips its own type pass; every other build keeps it | 2026-12 | in force |
| The harness and its tests live in gatelaw, and a sync copies them | 2026-11 | in force |
| The report lists the last pushes and a guard keeps the moments map whole | 2026-11 | in force |
| A trace row names its commit and the red step | 2026-11 | in force |
| The push runs its steps through one runner that names the red one | 2026-11 | in force |
| A log keeps four coverage totals and a command's first and last lines | 2026-11 | in force |
| A script reads a child's whole output and a full phase says its caches | 2026-11 | in force |
| Stryker runs the suite in the `forks` pool, the pool `vitest run` uses | 2026-11 | in force |
| A browser subscription started in an effect is released | 2026-11 | in force |
| The commit hook formats every file the format check reads | 2026-11 | in force |
| The locale layout is the root layout and the locale comes from `next/root-params` | 2026-11 | in force |
| Gate checks refuse a value they cannot judge | 2026-11 | in force |
| docs:check reads the tree as a clean checkout does | 2026-10 | in force |
| The gate's strict flags are read from the commands | 2026-10 | in force |
| Gate tests pin the git defaults their flags override | 2026-10 | in force |
| The app sits at the git root | 2026-10 | in force |
| Mocks reset before every test | 2026-10 | in force |
| The type check keeps its state file and still sees every input | 2026-10 | in force |
| The iterate chain: a config edit reruns everything, ESLint sees the changed files, a deleted route cannot red the types | 2026-10 | in force |
| Tailwind scans only the folders that hold markup: an `@source` allowlist | 2026-10 | in force |
| The logger writes each level through its own console method | 2026-10 | in force |
| The rate limiter follows Next's Server Action rule and logs no client address | 2026-10 | in force |
| The Web Vitals sink logs a validated allowlist, never the posted body | 2026-10 | in force |
| Gate scripts cannot pass silently or race on ports | 2026-10 | in force |
| A probe's server group is recorded, so a killed probe cannot leave it running | 2026-10 | in force |
| The Node floor is computed from the lockfile, not written by hand | 2026-10 | in force |
| Each page states its own social preview, with its own image file | 2026-10 | in force |
| Vendor `splitChunks` groups take JavaScript modules only | 2026-10 | in force |
| Dependencies: newest compatible, a hold only for a measured incompatibility | 2026-10 | in force |
| `agentRules: false` keeps `next dev` out of `AGENTS.md` | 2026-10 | in force |
| Footer year is read once at module load | 2026-10 | in force |
| Doc pointers are backticked paths, never `@` imports | 2026-10 | in force |
| Runtime axe scan inside the existing page specs | 2026-10 | in force |
| Playwright `failOnFlakyTests` in CI | 2026-10 | in force |
| zizmor audits the workflows in `security.yml` | 2026-10 | in force |
| First-load JS budget: `size:check`, full phase only | 2026-10 | in force |
| Every GitHub Action is SHA-pinned; workflow tokens default to read-only | 2026-10 | in force |
| Guards born of the 2026-10 audits | 2026-10 | in force |
| Playwright `maxFailures: 10` on the gate run and in CI | 2026-10 | in force |
| Docs: ADR-lite, one canonical place per fact, an always-on core of Cursor rules | 2026-10 | in force |
| Agent limits in a committed `.claude/settings.json` | 2026-09 | in force |
| One Dependabot group carries every non-major update | 2026-09 | in force |
| vitest is held at 4.1.x because the Stryker runner kills nothing under vitest 5 | 2026-09 | in force |
| Content variance is measured in a browser, not asserted in jsdom | 2026-08 | in force |
| The 44 px touch floor is a ratchet, not a redesign | 2026-08 | in force |
| `outline-hidden`, never `outline-none` | 2026-08 | in force |
| Tailwind class lint: two rules adopted, `no-unknown-classes` refused | 2026-08 | in force |
| Gate hygiene: no fail-open shape, no second list | 2026-08 | in force |
| Cross-engine coverage is opt-in and scoped | 2026-08 | in force |
| Complexity ratchet: thresholds above the measured ceiling, production code only | 2026-08 | in force |
| Mutation testing is a weekly strength gate, outside `verify` | 2026-08 | in force |
| The gate ladder: each tier is a superset of the one below | 2026-07 | in force |
| The gate chain has one readable home | 2026-10 | in force |
| Advisory exceptions are data; an allowance is the last resort | 2026-07 | in force |
| The gate runs from a clean clone: `check-build-env` | 2026-07 | in force |
| ESLint 10, with `$eslint` overrides and a literal `settings.react.version` | 2026-07 | in force |
| `no-magic-numbers` ignores HTTP status codes | 2026-07 | in force |
| Constants only for a second call site or an external contract | 2026-05 | in force |
| External data is parsed at the boundary with Zod | 2026-05 | in force |
| Content Security Policy: nonce on dynamic routes, `'unsafe-inline'` on ISR routes | 2026-05 | in force |
| `web-vitals` is an explicit dependency next to `next/web-vitals` | 2026-05 | in force |
| Rejected, and the event that reopens each | 2026-05 | in force |
| ESLint and Oxlint are layered, and the type-aware presets sit after the Oxlint block | 2026-04 | in force |
| i18n is next-intl SSR with a `[locale]` segment | 2026-04 | in force |
| Rate limiting runs in `proxy.ts`; the limiter core is Edge-safe | 2026-04 | in force |
| Build and styling basics: webpack build, Tailwind v4, lockfile root, named vendor chunks | 2026-03 | in force |

## Test environment follows the file extension: node for `.ts` and scripts, jsdom for `.tsx`

2026-12 · in force · guard `scripts/vitest-force-rerun.test.mjs` · evidence: `vitest.config.ts`

- **Context:** `environment: 'jsdom'` applied to every test file, and about half of them (the gate scripts, config
  tests, plain `.ts` logic) never touch a DOM. Measured on this machine with `vitest run --maxWorkers=2` over the same
  681 tests: the summed `environment` time was 20.2 s and 20.0 s before, 4.7 s and 5.2 s after (wall 26-30 s
  before, 19-20 s after, 1-minute load 11-12 both times).
- **Decision:** two inline `projects` that extend the root options: `node` (`**/*.{test,spec}.ts`,
  `scripts/**/*.{test,spec}.mjs`) and `dom` (`**/*.{test,spec}.tsx`). One home for the rule, so a new kit script test
  lands in node with no per-file line. The one `.ts` test that builds a DOM carries `// @vitest-environment jsdom`.
- **Consequences:** a `.ts` test that reaches for `document` fails with `document is not defined` (the cure is the
  pragma, not a rename). The `include` lists must not overlap, and the guard pins the match of sample paths.
  `vitest run --changed` still selects a touched test in either project (checked in a scratch clone), and the
  config file still triggers the whole suite. Coverage and `forceRerunTriggers` stay root options.
- **Status:** in force.

## The gate's build skips its own type pass; every other build keeps it

2026-12 · in force · guard `scripts/iterate-chain.test.mjs`, `next.config.test.ts` · evidence: `next.config.ts`, `package.json` `build:typechecked`

- **Context:** the gate type-checks the tree, and the Next production build then type-checks the same tree again
  (`Finished TypeScript in 1.4-2.5 s` per local build; the CI audit measured 4.8-5.0 s).
- **Decision:** `next.config.ts` sets `typescript.ignoreBuildErrors` only when `GATE_TYPECHECKED=1`. Only the script
  `build:typechecked` sets it, and the gate chain (`scripts/gate-tiers.json`) runs that script after its type check.
  A plain `npm run build` (developer, host, the CI `build` job, the measure command) has no type check before it
  and keeps its own.
- **Consequences:** a type error is reported at the gate's type-check step; the plain build of the same tree fails
  on it (seeded error: build exit 1, type check exit 2). Local build wall time 5-6 s before, 3 s after, the type pass
  1.4-2.5 s down to 3 ms. A new gate step that edits sources between the type check and the build would break
  the premise: put it before the type check.
- **Status:** in force.

## Remote CI is one short build job and the push is the whole gate

2026-12 · in force · guard `scripts/ci-workflow.test.mjs`, `docs:check` `ciSteps` and `rulesetContexts` · evidence: `.github/workflows/ci.yml`, tier law CI bullet in `AGENTS.md`

- **Context:** the last five green pull-request CI runs billed 7.6 minutes each on average (4 jobs: validate, Turbopack
  smoke, image lookup, cross-browser), 12 with the security and gate-integrity runs of the same head; every one of
  them re-ran what the local push had already run.
- **Decision:** a pull request runs `build` (clean install, production build, bundle budget, gitleaks over the whole
  history) and nothing else; a Dependabot pull request runs the old CI chain as the second job and skips `build`. From
  phase 1 the push runs the whole gate on three engines with worker caps. No push trigger, no release automation,
  Dependabot monthly with two npm pull requests; the scans in `security.yml` run weekly or on a `.github/**` change.
- **Consequences:** the three required checks are the ones in `.github/ruleset.json` (a skipped job reports success). Not
  covered: a pull request before the first deploy gets its production build from the first job only, and the `if:` of
  the Dependabot job has no run until the first Dependabot pull request.
- **Browser cache:** the Dependabot job's Playwright cache is keyed on the locked `@playwright/test` version, not on
  the lock file every such pull request changes. A pull request run saves a cache for its own merge ref and restores
  only from its own earlier runs, the base branch and the default branch (GitHub, "Dependency caching reference"),
  and no run on the default branch writes this cache (CI has no `push` trigger), so the key alone does not yet hit
  across pull requests: that needs a scheduled or manual job on the default branch that saves the same key.
- **Status:** in force. Revisit when a defect the old CI would have caught reaches `master` twice in a month.

## The harness and its tests live in gatelaw, and a sync copies them

2026-11 · in force · guard `scripts/docs-check.mjs` (the manifest check) · evidence: `.gatelaw.json`, `scripts/gate-files.json`

- **Context:** each template carried its own copy of the gate scripts, their test files, the `.cursor/` templates,
  commands and shared rules, and the shared block of `AGENTS.md`. The copies drifted, and a harness change cost one
  pull request per template. This repository also kept a list of harness tests that a push leaves out when it
  changes no harness file; that list and the code that applied it are gone, the push never shortens its gate.
- **Decision:** gatelaw, a repository that is not a published package, holds the one copy. `gatelaw sync` writes the
  listed files at the same paths for the profile named in `scripts/gate-tiers.json` (`next`), fills the block between
  the `shared-harness` markers, removes the test files that moved out, and records each copy (sha256, mode), the
  block and the removed tests in `.gatelaw.json`. A test file moves whole when it reads nothing of this repository,
  stays when it reads only this repository, and splits when it does both: gatelaw keeps the half over fixtures, this
  repository keeps the other as `<name>.repo.test.mjs`, which sync never touches. Three scanners that walk every
  file under `scripts/` are synced as copies, so they still guard what is added here. The stack's own facts are
  data in `scripts/gate-tiers.json` (`siblings`, `gateEnv`, `probe`, `measure`, `crossBrowser`), not code.
- **How a hand edit is caught:** `docs:check` is red on a changed copy, a changed mode, a missing file, a manifest of
  a `dirty` gatelaw tree and a missing manifest; the remedy is to edit the file in gatelaw and sync. A fork detaches
  by deleting `.gatelaw.json`.
- **Stays here:** `drop-stale-route-types`, the build-env and bundle-budget checks and their
  tests, and the guards over this repository's configs.
- **Status:** in force.

## The report lists the last pushes and a guard keeps the moments map whole

2026-11 · in force · guard `scripts/trace-report.test.mjs`, `scripts/docs-check.test.mjs` · evidence: `scripts/trace-report.mjs`, `scripts/docs-check.mjs`

- **Context:** the map from traced label to moment is kept by hand, and a label that no moment names is never judged,
  whatever it costs. A push row had to be found among the rows by eye.
- **Decision:** `trace:report` ends with the push ledger: the last 20 rows under the push moment's `expected` label,
  each with its time, verdict, failed step, duration and head; a row from before a column shows `-` there.
  `docs:check` fails when a label traced in `package.json` or a hook is on no moment's `expected` or `forbidden` list,
  and skips that check when `gate-tiers.json` has no `moments`.

## A trace row names its commit and the red step

2026-11 · in force · guard `scripts/gate-trace.test.mjs`, `scripts/trace-report.test.mjs`, `scripts/docs-check.test.mjs` · evidence: `scripts/gate-trace.mjs`, `scripts/trace-report.mjs`, `scripts/docs-check.mjs`

- **Context:** a red push left a row with an exit code and nothing else: the step that failed and the commit that was
  pushed had to be dug out of the terminal.
- **Decision:** a row has two more columns, `head` (the full sha of HEAD when the run started, empty when git cannot
  say) and `failedStep` (the label the runner writes to the file named by `GATE_TRACE_STEP_FILE`). `gate-trace.mjs`
  gives each traced command a fresh temp folder for that file, reads it after the command exits and removes it; the
  column is empty on a pass or when nothing was written, and the exit code is the command's own either way.
  `trace:report` and `docs:check` read 8, 9 and 11 fields, so an old log still parses.

## The push runs its steps through one runner that names the red one

2026-11 · in force · guard `scripts/bench-verify.test.mjs`, `scripts/verify-push.test.mjs`, `scripts/audit-gate.test.mjs` · evidence: `scripts/bench-verify.mjs`, `scripts/verify-push.mjs`

- **Context:** the push ran `npm run <target>`, an `&&` chain: it stops at the first red but never says which step that
  was. A step list of its own (`bench:verify` had one) loses arguments such as `--range` and drifts from the gate.
- **Decision:** `verify-push.mjs` expands its target into leaf steps (`expandSteps`) and runs them in order (`runSteps`),
  output inherited. `npm run` hops and the tracer wrapper are followed, every argument is kept, a segment npm hands to
  its shell (an env prefix, quotes) runs through `sh -c`, and a cycle, a missing script or a `pre`/`post` script throws,
  so no step is dropped. One line names each step before it starts; the run ends with `✖ <target>: step <label> failed
  (exit <code>) after <s> s; <k> later steps not run` or `✓ <target>: <n> steps passed in <s> s`. The exit code is the
  failed step's own, 1 for a signal. `npm_*` variables are not set (no gate script reads one); `node_modules/.bin` leads
  PATH. A push writes one trace row, `verify:push`: the rows of the wrapped scripts it used to nest are gone, and nothing
  read them (`trace:report` skipped a nested row, the budget reads `verify:push`). A line that needs a person starts with
  `ACT` (a budget drift, a stale audit allowance), so a push log names the action.

## A log keeps four coverage totals and a command's first and last lines

2026-11 · in force · guard `scripts/check-coverage.test.mjs` · evidence: `vitest.config.ts`, `.cursor/templates/LANE.md`

- **Context:** the `text` coverage reporter printed a row per file into every coverage log and nothing read it
  (`scripts/check-coverage.mjs` reads only the dropout lines). A lane that printed the tail of a log lost the line that
  says what the run selected, and a command piped into `tail` hid its exit code.
- **Decision:** the terminal reporter is `text-summary`: the four totals, and a missed threshold is still named
  (`ERROR: Coverage for lines (<n>%) does not meet global threshold (<n>%)`, exit 1). The per-file table is one flag away (`--coverage.reporter=text`). A lane prints the exit code, the log's first line
  and its last 40 lines.

## A script reads a child's whole output and a full phase says its caches

2026-11 · in force · guard `scripts/output-limits.test.mjs` · evidence: `scripts/child-output.mjs`, `scripts/child-output.test.mjs`, `scripts/verify-push.test.mjs`

- **Context:** a sync child call (`spawnSync`, `execSync`, `execFileSync`) keeps stdout and stderr together up to
  `maxBuffer`, 1 MiB by default; past it the child is killed (`ENOBUFS`, status null) and a check that reads only
  `status` fails with no reason. Measured (Node 24.10.0, macOS): 600 KiB on stdout plus 600 KiB on stderr ends in
  `ENOBUFS`, and with 64 MiB the same call ends in status 0. A script that echoes a captured output and then calls
  `process.exit()` loses its tail on a pipe: 65,536 of 1,048,576 bytes arrive, while `process.exitCode` and a return
  deliver all of them. `GATE_PHASE=full` was documented as "the full chain"; it runs every stage, but Prettier still reads `.prettiercache` (no workflow restores it, so CI starts without).
- **Decision:** every capture in `scripts/*.mjs` passes `maxBuffer: OUTPUT_LIMIT_BYTES` (256 MiB,
  `scripts/child-output.mjs`); `check-coverage` and `audit-gate` print one line naming the limit when `ENOBUFS` stops a
  child, and fail. A script that echoes a child's output sets `process.exitCode` and returns. The guard fails both a
  capture with no limit and an echo followed by `process.exit(`. A full `GATE_PHASE` (`full` or `1`) prints one line:
  every stage runs, the Prettier cache still applies, and
  `rm -f .prettiercache && GATE_PHASE=full git push` skips nothing. The push's `lint` also runs
  ESLint uncached (no `--cache` in `package.json`): a cached run replays an old verdict of a type-aware rule
  (typescript-eslint FAQ, "Can I use ESLint's `--cache` with typescript-eslint?": "it will only work reliably for
  untyped rules -- and even then, not always", https://typescript-eslint.io/troubleshooting/faqs/eslint/). Measured
  2026-11-19, median of 3 runs per mode on the maintainer's Mac, one file changed: 3.6 s cached, 11.3 s uncached.
  `fix`, the staged pass and `lint-changed` keep their cache.
- **Status:** in force.

## Stryker runs the suite in the `forks` pool, the pool `vitest run` uses

2026-11 · in force · guard `scripts/mutation-scope.test.mjs` · evidence: https://github.com/stryker-mutator/stryker-js/releases/tag/v10.1.0

- **Context:** the weekly job went red on 2026-11-09 before it mutated anything: `next.config.test.ts: Module did not
  self-register: '.../@parcel/watcher-linux-x64-glibc/watcher.node'`. `next.config.ts` imports `next-intl/plugin`,
  which loads the `@parcel/watcher` addon; `shared/lib/logger.test.ts` imports `next.config` too. The Stryker vitest
  runner defaults to the `threads` pool with one worker, so each test file gets its own worker thread. On Linux the
  addon loads in the first thread and fails in a later one (Node alone: one worker loads, a second sequential worker
  fails; macOS loads both). `vitest run` uses `forks`, a process per file, so the gate never saw it. Stryker 10.0.0
  counted a test file that fails to load as no tests (275 tests ran, not 298, and the 23 of `next.config.test.ts` never
  ran); 10.1.0 (2026-10-23) reports it, and the dependency bump of 2026-11-07 took 10.1.1.
- **Decision:** `stryker.config.json` sets `vitest.pool` to `forks` (an option new in 10.1.0). Not mocking
  `next-intl/plugin` in one test: two files load the addon, and a third would repeat the failure. Not excluding
  `next.config.test.ts`: it is the only test that reads `API_PATHS.CSP_REPORT` (through the `Reporting-Endpoints`
  header), so it kills mutants in `shared/constants` that no other test does.
- **Guard:** `scripts/mutation-scope.test.mjs` fails when the pool Stryker names differs from the one `vitest.config.ts`
  names (the vitest default, `forks`, when it names none). The dry run is the quick check on a Linux box:
  `npx stryker run --dryRunOnly --concurrency 4`.
- **Same cause, second symptom:** a failed Stryker run leaves `.stryker-tmp`, a full instrumented copy of the repository,
  and `vitest run` collected its test files (measured with a probe file). `vitest.config.ts` `test.exclude` now lists
  `**/.stryker-tmp/**`; the same test file holds it.
- **Status:** in force.

## A browser subscription started in an effect is released

2026-11 · in force · guard `eslint.config.js` · evidence: `scripts/lint-config.test.mjs`, `app/providers.test.tsx`

- **Context:** types, unit tests and the other lint rules all pass on an effect that adds a listener, starts a timer,
  an observer or a request and returns no cleanup. The leak shows only as work that keeps running after unmount and
  holds the component's state. The first run found two in `app/providers.tsx`: a `load` listener and a timer.
- **Decision:**
  - Every `no-leaked-*` rule of `eslint-plugin-react-web-api` (pinned exactly; listener, fetch, IntersectionObserver,
    interval, ResizeObserver, timeout) is an error over the files the React rules cover. Named rules, never a preset,
    so a new rule in a release cannot change the gate.
  - The guard cases in `scripts/lint-config.test.mjs` lint a leaking and a released form for each rule and fail when
    one is dropped. They sit in that file because it already lints snippets with the options the real config resolves.
  - A state value rebuilt from other values in an effect is reported by oxlint's `react/set-state-in-effect`, not by
    ESLint: `eslint-plugin-oxlint` switches the ESLint twin off. A guard case runs the repository's oxlint config over
    it, so no second effect plugin was added.
- **Limits:** a state copy of a prop with no effect (`useState(props.value)`) is reported by no rule; the guard file
  records it as a known gap.
- **Status:** in force.

## The commit hook formats every file the format check reads

2026-11 · in force · guard `package.json` (`lint-staged`) · evidence: `scripts/lint-config.test.mjs`

- **Context:** `format:check` reads every tracked file prettier can parse, but the `lint-staged` globs named only
  five extensions, so a staged `.mjs` or `.css` file passed the hook unformatted and failed at the push.
- **Decision:** `.mjs` and `.cjs` join the code glob (ESLint and oxlint both lint them); `.css` joins the
  prettier-only glob. A test takes every tracked file prettier checks and asserts that a `lint-staged` glob matches it,
  using lint-staged's own matcher, so a new extension fails the test instead of the push. A commit that stages only
  files a linter ignores (a declaration file, `postcss.config.mjs`) must pass too: oxlint exits 1 with "No files found
  to lint" when every file it is given is ignored, and ESLint warns about an ignored file. So the oxlint command carries
  `--no-error-on-unmatched-pattern` and the ESLint command `--no-warn-ignored`; the same test runs both commands on
  one ignored tracked file per pattern, after proving the files fail or warn without the flag.
- **Status:** in force.

## Gate checks refuse a value they cannot judge

2026-11 · in force · guard `scripts/docs-check.mjs` · evidence: `scripts/audit-gate.test.mjs`, `scripts/docs-check.test.mjs`, `scripts/check-version-holds.test.mjs`, `scripts/check-gate-integrity.suppressions-3.test.mjs`

- **Context:** each gap let a gate pass, or fail, for the wrong reason. A comparison with an absent, NaN or string
  ceiling is false both ways, so the suite was never judged. size-limit enforces an entry only when it has a limit. A
  renamed file's added lines drop out of the `AM` diff filter unless rename detection is off. A hard-coded
  `origin/master` fails where the default branch is `main`. An advisory took the rating of whatever package it came
  through.
- **Decision:**
  - `audit-gate` judges an advisory by its own rating; the package it was reached through stands in only when npm
    printed none, and an advisory reached through two packages is listed once, at its highest rating. A low advisory
    behind a high package is no longer red; a critical one behind a low package is.
  - `docs:check` refuses a suite in `gate-tiers.json` whose `max` is not a positive integer or that lacks `dir`,
    `match` or `count`, reads `docs/` as a doc folder, and judges `file.ext:12:5` like `:12`.
  - `check-version-holds` takes a URL or the path of an existing file as evidence, never a path with a line number.
  - `gate:integrity` finds its base itself (`origin/master`, else `origin/main`) and exits 2 when neither exists; an
    explicit `--base` is used as given.
  - A test pins `--no-renames` in the suppression read, and where a template has `.size-limit.json`, every entry must
    carry a byte `limit` and `brotli: true`.
- **Status:** in force.

## docs:check reads the tree as a clean checkout does

2026-10 · in force · guard `scripts/docs-check.mjs` · evidence: `scripts/docs-check.test.mjs`

- **Context:** the disk alone answers differently on a machine that kept an emptied folder or an ignored file than on
  a clean checkout, so the same docs were green here and red in CI. A line number moves with every edit and nothing
  can check it; a symbol can be searched. A cap and an index that only prose states are exceeded one entry at a time
  (the gate-chain entry ran 31 lines, over the cap), and a typed `_measured` count in `scripts/gate-tiers.json` read
  19 for a suite that holds 22 `test(` calls.
- **Decision:** a path in a doc resolves only to a file git lists (tracked, or new and not ignored) that is on disk, or
  to a folder holding one; this file is judged the same way, so an evidence link that points nowhere is red. A path
  that ends in a line number is red, a file at the root included: cite the symbol. This file keeps its shape: one index
  row per entry heading, at most 30 lines after a heading. A browser suite's measurement is printed on every run and no
  suite carries a hand-written count. Where git cannot list the files, the run says the path and line-pointer checks
  did not run instead of claiming them.
- **Status:** in force.

## The gate's strict flags are read from the commands

2026-10 · in force · guard `scripts/docs-check.mjs` · evidence: `scripts/docs-check.test.mjs`

- **Context:** the chain view in `scripts/gate-tiers.json` is derived from `package.json` and then compared with it, so
  a flag dropped from a script is dropped from the view the same way and both equality checks stay green. A lint that
  tolerates warnings, a test run that watches, or a "no tests found" pass is a gate that approves what it did not run.
  The oxlint run in `scripts/lint-config.test.mjs` spells its own argv, so it never read the script either.
- **Decision:** `docs:check` expands every gate script through its `npm run` steps and requires the flags that make a
  tool strict: `--max-warnings 0` for ESLint, `--deny-warnings` for oxlint, and a test run that runs once
  (`vitest run`) and never watches. `--passWithNoTests` may appear only in the iterate chain, the check
  `moments.iterate` names in `scripts/gate-tiers.json`.
- **Status:** in force.

## Gate tests pin the git defaults their flags override

2026-10 · in force · guard `scripts/check-gate-integrity.fixtures.mjs` · evidence: same file

- **Decision:** a fixture repository sets repository-local git config that is the opposite of what each git flag of
  the gate overrides (`diff.renames`, `diff.noprefix`, `core.quotepath`, `color.diff`). That config beats the
  developer's global one, and the gate's own git reads it too.
- **Why:** a flag's test is red on removal only while git would otherwise do the other thing, and a developer's global
  config can make git do that thing on one machine only. Measured here on 2026-10-29, one flag deleted at a time from a
  scratch copy of the checker: with a global config of `diff.renames=false`, `diff.noprefix=true` and
  `core.quotepath=false`, deleting `--no-renames`, `--no-prefix` or the quotepath override left the suite green; with
  the fixture defaults each deletion fails tests (2, 81 and 2). `--no-color` needs no global config, since git does not
  colour a pipe: its deletion fails 85 tests only under the fixtures' `color.diff=always`.
- **Status:** in force.

## The app sits at the git root

2026-10 · in force · guard `scripts/check-hooks.mjs` · evidence: `scripts/check-hooks.test.mjs`

- **Decision:** `scripts/check-hooks.mjs`, the first step of `verify:iter`, `verify` and `verify:scaffold`, refuses an
  app whose folder is not the git root, CI included, and says so in three lines.
- **Why:** the gate scripts read git paths relative to the repository root (staged names, the hooks path,
  `ref:path`). From a subfolder they match nothing and say nothing, and the hooks check itself resolved the hooks
  folder against the folder it ran in, so an installed app there passed while git ran no hook. A refusal costs a
  sentence in the fork checklist; support costs every script a rewrite and a test of its own.
- **Status:** in force.

## Mocks reset before every test

2026-10 · in force · guard `scripts/vitest-force-rerun.test.mjs` · evidence: `vitest.config.ts`

- **Decision:** `mockReset: true` in `vitest.config.ts`. Vitest keeps a mock's calls and implementation from one test
  to the next by default; resetting before each test returns a mock to the implementation it was created with, so
  the order of the tests in a file cannot decide a verdict. A mock therefore keeps only the implementation it was
  created with: a return value or a spy is set inside the test or in a `beforeEach`, never once at module level
  (`.cursor/rules/testing.mdc`).
- **Consequences:** the config test pins the value; a test that relied on a mock set once at module level fails
  with the reset on, and is fixed in the test, never by switching the option off.
- **Status:** in force.

## The type check keeps its state file and still sees every input

2026-10 · in force · guard `tsconfig.json` · evidence: `package.json` `typecheck`

- **Context:** `tsconfig.json` sets `incremental: true`, so a run keeps `tsconfig.tsbuildinfo` (git-ignored) and
  the compiler is called with `--noEmit`. A sibling template runs `tsc -b` per project, and there a plain run stays
  green over a changed type file outside the `include` and needs `--force`, so its push tiers run a forced check.
- **Decision:** no forced variant here. Measured on a scratch project with TypeScript 6.0.3 on 2026-10-29: after a
  warm run, a changed declaration file outside the `include` turned `tsc --noEmit` red, and so did deleting a key
  of an imported JSON file; `tsc -b` over the same project stayed green (exit 0) for the changed declaration file
  and went red only with `--force`. The blind spot of `tsc -b` does not apply to this check.
- **Consequences:** `noImplicitOverride` sits beside `noUncheckedIndexedAccess`; the two lifecycle members of
  `shared/ui/common/ErrorBoundary/index.tsx` spell `override`. Reopen if this check moves to `tsc -b`: its blind
  spot would then need a forced run at the push.
- **Status:** in force.

## The iterate chain: a config edit reruns everything, ESLint sees the changed files, a deleted route cannot red the types

2026-10 · in force · guards `scripts/vitest-force-rerun.test.mjs`, `scripts/css-fingerprint.test.mjs`, `scripts/lint-config.test.mjs`, `scripts/lint-changed.test.mjs`, `scripts/drop-stale-route-types.test.mjs`, `scripts/iterate-chain.test.mjs`, the chain view checked by `docs:check` · evidence: `.cursor/brain/VERIFICATION.md`, the red-first runs named below

- **Context:** `verify:iter` answered about something other than the change in six ways, each reproduced before the fix.
  (1) With `package.json` dirty, `vitest run --changed` ran 0 of 64 test files in a checkout under `.worktrees/` (1 with
  `vitest.config.ts` dirty): the runner's trigger for the config matches only a directory of that name, and a `**` in
  either never crosses a dot-directory. (2) A `@utility` added to `app/globals.css` left a cached ESLint run green
  while a fresh run failed on class order: the Tailwind rules read the stylesheet themselves and ESLint's cache keys
  on the file and the resolved config only. (3) Oxlint has no types, so type-aware findings appeared first at the commit
  hook. (4) A scratch script under tracked `.cursor/` failed `lint:oxlint`. (5) A deleted route left a generated
  `validator.ts` importing it: `tsc` failed with TS2307 until a live `next dev` rewrote it. (6) `mutation-scope.test.mjs`
  reads configs as text, so `--changed` never selects it and a new top-level layer failed only at the push.
- **Decision:** (1) `forceRerunTriggers` are literal paths anchored at the config's folder, glob syntax escaped. (2) The
  ESLint config carries a fingerprint of the stylesheet, its local `@import`s and the installed version of each package
  it imports (`tailwindcss`, `tw-animate-css`; the nearest `node_modules` above the importing file) in `settings` for
  `**/*.tsx`; ESLint hashes `settings` into every cache entry, so `fix` and the staged pass follow it with no
  second cache, and a package upgrade needs no manual `.eslintcache` delete. (3) `lint-changed` lints tracked changes
  against HEAD plus untracked files with the `lint` flags and the cache of `fix`, and skips ignored paths quietly. (4) Both
  linters ignore `.cursor/`. (5) `typecheck` drops a generated type file only when it imports a module that is gone.
  (6) The chain runs the scope test by name (0.85 s alone).
- **Consequences:** a dirty `package.json` or vitest config costs the whole suite (~18 s, over the 15 s iterate budget,
  on purpose); the rest, five runs at a load of 8 to 11 on 12 cores: 3.1 s docs only, one component 8.3 s the first
  time and 4.6 s on a re-run, ten files 9.9 s and 5.4 s. Rejected: the stylesheet hash in the cache PATH (`.eslintcache/<hash>`): an
  existing `.eslintcache` file makes ESLint skip the write silently (measured: exit 0, file unchanged), and `fix`
  and the staged pass would need a wrapper too. Not covered: a patched copy of a package with an unchanged version (the
  package's files are not hashed).
- **Status:** in force.

## Tailwind scans only the folders that hold markup: an `@source` allowlist

2026-10 · in force · guard `app/globals.test.ts` · evidence: `app/globals.css`

- **Context:** Tailwind 4 ships a rule for every class-shaped string in every file git does not ignore, so a class
  quoted in a test, a spec, a script, a root config file, a Markdown page or an agent rule became CSS that no page
  uses. Measured with the production PostCSS pipeline: 20 stray utility rules, 13 `@property` registrations and a
  forced-colors block; 27,012 B minified (5,723 B gzip) before, 23,920 B (5,338 B) after (the earlier measurement; both
  forms now 23,918 B); a cold compile of about 68 ms before and 52 ms after (median of seven fresh processes). That fix
  was a deny list of eight `@source not` lines: a folder added later was scanned, strays included, and nothing failed.
- **Decision:** `@import 'tailwindcss' source(none)` turns the automatic scan off and four `@source` lines name what is
  read: `app/`, `features/`, `shared/` and `messages/` (app copy, so it stays scanned). One `@source not` line keeps
  the tests and specs inside them out. A folder with class names that is added later needs one `@source` line; one
  without needs nothing. Inside a named folder the scanner still skips what git ignores, and `tw-animate-css` still
  resolves (both checked by compile). Compiled over this repository the two forms give the same bytes (29,185 B, or
  23,918 B minified), so what changes is what a new folder does, not what ships today. `app/globals.test.ts` compiles
  the real stylesheet with the real PostCSS plugin over a throwaway project and fails when a sentinel class ships from
  a file the lines leave out (a script, a config, Markdown, tooling, an unlisted folder, a test or spec), when a named
  folder stops shipping, when removing one `@source` line does not stop its folder shipping, when a named folder does
  not exist, and when a top-level folder that holds markup files (`.tsx`, `.jsx`, `.html`, `.mdx`, `.vue`, `.svelte`)
  is neither named, nor listed as not rendered from, nor ignored by git; a control compile proves each fixture is
  scanned without the allowlist. The test imports the stylesheet, so that `vitest run --changed` selects it on a
  CSS-only edit; Vitest swaps every CSS import, `?raw` included, for an empty module, so it reads the text with `fs`.
- **Consequences:** a fork that adds a top-level folder with markup files adds a line, and the test names the folder
  until it does; the test cannot see classes held only in a `.ts` or `.js` file of a new folder, so that folder needs
  the `@source` line by hand. A fork that renders Markdown or MDX with utility classes in it names that folder too.
  Words in `messages/*.json` can still ship a utility: the word "table" ships `.table`. The selection edge relies on two
  Vitest 4.1 internals (the plugin that empties a CSS import, and the walk over a test's transformed imports), so after
  a Vitest bump `vitest related app/globals.css --run` must still select the test.
- **Status:** in force.

## The logger writes each level through its own console method

2026-10 · in force · guard `shared/lib/logger.test.ts` · evidence: `shared/lib/logger.ts`, `next.config.ts` `compiler.removeConsole`

- **Context:** `compiler.removeConsole` strips every console method that is not in `exclude`, and `exclude` named only
  `error` and `warn`. The logger wrote every level through `console.log`, so a production deployment logged nothing.
- **Decision:** `info`, `warn` and `error` go through `console.info`, `console.warn` and `console.error`, in production
  and in development, and `exclude` is `['error', 'warn', 'info']`. `debug` keeps `console.log`, because it prints only
  in development, where nothing is stripped. In a browser in production `info` is not written (`typeof window`),
  because a production build used to strip it there; `warn` and `error` stay.
- **Consequences:** `warn` and `error` JSON lines now go to stderr, `info` to stdout. The test reads both sides: the
  config imported under production, and the methods each level calls. It fails if production would strip a method the
  logger uses. It reads the config, not the compiled bundle.
- **Status:** in force.

## The rate limiter follows Next's Server Action rule and logs no client address

2026-10 · in force · guard `proxy.test.ts` · evidence: `proxy.ts`, `getServerActionRequestMetadata` in `next/dist/server/lib/server-action-request-meta.js`

- **Context:** only a request with `next-action` was limited, but Next also runs header-less form POSTs as actions: a
  form posted without script sends no header. The failure log held the first 24 characters of the key: a whole IPv4
  address, or the leading groups of an IPv6 one, and for an anonymous key (`anon:` plus the user agent) the start of
  the user agent. The Upstash error text embedded the whole command, key included.
- **Decision:** limit a POST that carries the header, or whose content type is exactly
  `application/x-www-form-urlencoded`, or starts with `multipart/form-data`. This is Next's own rule
  (`getServerActionRequestMetadata`); `proxy.test.ts` compares its rows with Next's function, so an upgrade that
  changes the rule turns the test red. Log the key's kind plus 8 hex characters of SHA-256 over a random per-process
  salt: an unsalted 32-bit digest of an IPv4 address can be reversed by hashing all 2^32 addresses. Log the Upstash
  error with the key cut out (`[key]`).
- **Consequences:** a GET with `next-action` to a page is no longer limited; Next ignores the header on a GET. A POST
  with an empty `next-action` is limited. A urlencoded POST with `; charset=` is not limited, because Next compares
  the whole header (the test pins this). A hint matches only within one process.
- **Status:** in force.

## The Web Vitals sink logs a validated allowlist, never the posted body

2026-10 · in force · guard `app/api/vitals/route.test.ts` · evidence: `app/api/vitals/route.ts`

- **Context:** the beacon is a whole web-vitals `Metric`, with `entries`, `navigationURL` and an id, posted by any
  client, and `info` lines now reach production logs. A line without the page says that a metric was slow, not where.
- **Decision:** the route logs `name`, `value`, `delta`, `rating` and `navigationType`, each checked against the sets
  that `Metric` declares, and `page`, the path of the posted `navigationURL`. Each enum carries `satisfies`, so a
  web-vitals bump that drops a value fails typecheck. `page` is read from the raw body, not the schema, so a missing or
  malformed URL leaves the key out and never turns a valid metric into the invalid marker. Only `http:` and `https:`
  URLs count, because the pathname of `mailto:` is the address; the query, the hash, the credentials and the origin
  are dropped, and the path is cut at 512 characters, the limit of the CSP report route. Other keys are dropped. A bad
  or non-JSON body logs `{ invalid: true }`. The answer stays 204, and `requireSameOrigin` stays first.
- **Consequences:** a name or navigation type that the library adds later logs the marker until the schema names it.
  Production writes one info line per metric per page view, five validated fields and the page path each. A fork whose
  routes put an identifier in a path segment logs it, so it templates the path or drops `page` first.
- **Status:** in force.

## Gate scripts cannot pass silently or race on ports

2026-10 · in force · guards `scripts/is-entry-point.test.mjs`, `scripts/gate-trace.test.mjs`, `scripts/docs-check.test.mjs`, `scripts/probe.test.mjs`, `scripts/check-gate-env.test.mjs`, `scripts/quiet-ports.test.mjs` · evidence: `.cursor/brain/VERIFICATION.md` § Ports, `scripts/is-entry-point.mjs`, `scripts/quiet-ports.mjs`

- **Context:** each case was reproduced before the fix. (1) The entry check
  `import.meta.url === new URL('file://' + process.argv[1]).href`, in 20 scripts (18 spelled it so, two with
  `pathToFileURL`, which a symlink also defeats), was false through a symlink or for a path with `#` or `%`: the
  script then skipped its check and exited 0, and a marker check passed a focused test under such a folder.
  (2) `gate-trace` trimmed the front of `git status --porcelain`, so the first line of an unstaged edit (` M path`)
  lost its space, the path parse shifted by one character and a `.cursor/` file counted as code. (3) A helper named
  `fit` or `xit` that the file declares itself was reported as a focused or skipped test. (4) The probe could measure
  a server it did not start, and it left its own server alive on a signal. (5) The preflight called a port busy on
  one look: 7 of 100 runs went red against a port that flaps. (6) Tests bound fixed ports, and `listen(0)` ports
  inside the ephemeral range.
- **Decision:** (1) `scripts/is-entry-point.mjs` (real path, encoded) in every script that runs only when started;
  `is-entry-point.test.mjs` fails a hand-written guard. (2) `gate-trace` trims only the end of the status text
  (`trimEnd`). (3) A name the file declares itself is its own helper. (4) The probe takes the next free port, runs its
  server detached, signals the whole group on every way out, and refuses a measurement once its own server has
  exited. (5) Busy means two looks 150 ms apart (0 of 100 runs red). (6) Test ports come from `scripts/quiet-ports.mjs`:
  10000-19999, one hashed window of 100 per checkout, one lane per test file.
- **Consequences:** a new port-binding test file adds a lane to `LANES`. Two probes started within a second or two can
  still pick the same port; the server that loses it dies and its probe stops without measuring. Rejected:
  `import.meta.main` (Node 24.2 and later, experimental): a script run by an older Node reads `undefined` and skips its
  check, which is the fail-open class this decision closes. These scripts now differ from the sibling templates until
  the same edit lands there.
- **Status:** in force.

## A probe's server group is recorded, so a killed probe cannot leave it running

2026-10 · in force · guards `scripts/server-group.test.mjs`, `scripts/probe.test.mjs` · evidence: `scripts/server-group.mjs`

- **Context:** the probe starts its server detached, so the server leads a process group of its own and the probe's
  signal handlers stop it on a Ctrl-C, a closed terminal or a failed browser launch. A SIGKILL or a power cut runs no
  handler: the group outlived the probe and kept its port, so the next probe found the port busy and moved on, with
  the old server still running. Checked on this template's production server: the npm wrapper and the `next-server`
  worker that holds the port share one group, and after a SIGKILL of the probe the next run stopped it. The other
  measurements behind the rules below (a zombie leader answers signal 0, what `ps` prints for the wrapper) are in the
  header of `scripts/server-group.mjs`.
- **Decision:** right after the spawn the probe writes `.probe/server.json` (pid, port, arguments, the owner's pid and
  the start time from `ps`), and the next run reads it before it looks for a port. A recorded group is stopped only
  when all of these hold: the run that recorded it is gone, the group exists, the process at that pid started when the
  record says (a second of tolerance), and its command line carries every argument the server was started with, whole
  words, the `--` left out. Anything else is left alone, with one line saying why; nothing is signalled by port or by
  program name. Stopping is SIGTERM, a bounded asynchronous wait of 3 s, then SIGKILL. The record is removed only once
  the group is gone and only while the file still holds this run's own record, because probes in one checkout share it
  and the last to start owns it; a group that could not be signalled keeps it. `clearScreenshots` removes `*.png` only,
  since wiping the folder deleted the record unread. `scripts/server-group.mjs` knows no server, so the sibling
  templates take it unchanged.
- **Consequences:** where `ps` is missing the next run confirms nothing and signals nothing, and where process groups
  are missing (Windows) the probe stops the wrapper alone, as before. For a production probe the build runs before the
  record is read, so a stale server is still running during the build and is stopped just before the new one starts.
- **Status:** in force.

## The Node floor is computed from the lockfile, not written by hand

2026-10 · in force · guard `scripts/check-engines-floor.mjs` · evidence: `package.json` `engines.node`, `.nvmrc`

- **Context:** `.npmrc` sets `engine-strict=true`, so `npm ci` rejects a Node outside any installed package's
  `engines.node`. `package.json` said `>=24.0.0` while `jsdom` needs `^24.15.0` and `@babel/core` `>=24.11.0`: a
  Node 24.0 to 24.10 passed the declaration and failed the install. The floor moves with every bump.
- **Decision:** `engines.node` and `.nvmrc` sit at the lowest version of the major that every locked
  `engines.node` admits (24.15.0 at the time of writing). The check computes it and runs in `verify`, beside
  `check-version-holds`. A platform package no version of the major can install (`@img/sharp-win32-ia32`) is skipped.
  `engines.npm` is `>=11.10.0`, the first npm that reads `min-release-age` (npm/cli CHANGELOG, 11.10.0, 2026-02-11);
  the floor Node bundles npm 11.12.1. Measured in `node:24.15.0-bookworm` with npm 11.9.0: without `engines.npm` the
  install exits 0, warns `Unknown project config "min-release-age"` and rewrites the lockfile; with it `npm install`
  and `npm ci` stop on `EBADENGINE` under `engine-strict`, so the check needs no npm leg of its own.
- **Consequences:** a dependency bump that raises the floor turns the push red until both files move with it;
  `@types/node` stays on the same major. The check also fails when the lockfile's root `engines` differs from
  `package.json`: the next `npm install` rewrites it and leaves a dirty lockfile that `npm ci` never shows.
- **Status:** in force.

## Each page states its own social preview, with its own image file

2026-10 · in force · guards `shared/lib/pageMetadata.test.ts`, `e2e/smoke.spec.ts` · evidence: commit `abe873f` in Vadymk95/frontend-help-site (the site built from this template, which found every page previewing as Home), `shared/lib/pageMetadata.ts`

- **Context:** Next merges metadata one key deep, so a page's `openGraph` replaces the layout's whole object
  (generate-metadata reference). The template's pages set only `title`, `description` and `alternates`, so every page
  shared the home page's `og:title`, `og:description` and `og:url`, and the site shipped no `og:image` at all: a link
  to `/en/example-form` previewed as the home page, with no picture.
- **Decision:** `buildPageMetadata` (`shared/lib/pageMetadata.ts`) reads `meta.<page>` and returns the title,
  description, canonical, `alternates.languages`, `openGraph` and `twitter` of one page; every `generateMetadata`
  calls it. The picture is the `opengraph-image` file convention, a plain site-name card at `app/[locale]/` and a
  one-line re-export beside each page that uses the helper (a file is attached to the segment that holds it, and does
  not pass through a page's replaced `openGraph`).
- **Consequences:** a new page adds a `meta.<page>` block, the helper call and the image file; the unit guard fails
  a helper page without one, and the prod-mode smoke spec fails a page whose `og:title` or `og:url` repeats another
  page's or whose `og:image` is missing or not `image/png`. Fork rename list: restyle the card.
- **Status:** in force.

## Vendor `splitChunks` groups take JavaScript modules only

2026-10 · in force · guards `next.config.test.ts`, `e2e/smoke.spec.ts` · evidence: commit `9051f98` in Vadymk95/frontend-help-site (the site built from this template, which measured the root cause), `next.config.ts`

- **Context:** the vendor groups are `enforce: true`, so each takes every module under its `node_modules` path,
  whatever the type. `nextVendor` took next/font's generated sheet (`css/mini-extract`), the App Router listed that
  `.css` among the root main files and emitted `<script src="/_next/static/css/<hash>.css" async>` beside the
  `<link rel="stylesheet">`. Under `X-Content-Type-Options: nosniff` Chrome refuses `text/css` as a script and logs an
  error on every page; nothing in the gate looked at the console.
- **Decision:** every enforced vendor group carries `type: /^javascript\//` (`JAVASCRIPT_MODULES`), so CSS stays with
  Next. A new vendor group copies it.
- **Consequences:** `next.config.test.ts` fails an enforced group that accepts `css/mini-extract`; the prod-mode
  smoke spec fails on any console error, uncaught error or `<script src>` ending in `.css`. Both were shown red
  on the previous config first.
- **Status:** in force.

## Dependencies: newest compatible, a hold only for a measured incompatibility

2026-10 · in force · guard `scripts/check-version-holds.mjs` · evidence: PR #100, `scripts/version-holds.json`

- **Context:** a version pinned "to be safe" is a decision nobody re-reads; the holds had drifted between prose,
  `dependabot.yml` and the lockfile, and nothing stopped an agent bumping a held package.
- **Decision:** every package goes to its newest compatible stable release. A version is held only for an
  incompatibility someone measured; the hold is one entry in `scripts/version-holds.json` (range, reason, lift
  condition, evidence) plus a matching Dependabot `ignore`. `AGENTS.md` carries one line per hold and points there.
  `.npmrc` keeps `min-release-age=3`; skipping that cooldown is a per-instance operator call, never a default.
- **Consequences:** a lockfile or manifest outside a held range, a hold without its Dependabot ignore, or a hold on
  an absent package fails `verify`. A hold is lifted by the event named in its `lift` field, in one commit with
  its Dependabot ignore.
- **Status:** in force. `scripts/audit-allowlist.json` was empty from 2026-10-23, when GitHub withdrew the `braces`
  advisory, until 2026-11-18, held one dated entry (picomatch `GHSA-fc5q-39xc-vjpf`) until GitHub withdrew that
  advisory too, and is empty again since 2026-11-19; see "Advisory exceptions are data; an allowance is the last
  resort". A new allowance goes there with its reason and expiry.

## `agentRules: false` keeps `next dev` out of `AGENTS.md`

2026-10 · in force · guard `next.config.test.ts` · evidence: PR #100, `agentRules` in `next.config.ts`

- **Context:** The Next 16.4 dev server writes a managed `nextjs-agent-rules` block into `AGENTS.md` whenever it
  detects a coding agent and the block is missing. `AGENTS.md` is this repo's own law and must not drift under a
  dev server (measured: 10 added lines on 16.3.8 with the default, byte-identical with `false`).
- **Decision:** `agentRules: false` in `next.config.ts`. The one useful line of that block, where the
  version-matched Next docs live (`node_modules/next/dist/docs/`), is written by hand under `AGENTS.md` § Stack.
- **Consequences:** none at runtime. The option is documented in the installed Next at
  `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/agentRules.md`.
- **Upgrade block:** Next 16.5 added a second managed block (`nextjs-agent-upgrade`), written by the same dev server
  (`next build` writes nothing: a build left `git status` empty, a `next dev` run added the block). Switch:
  `experimental.agentUpgrade: false`, which also removes an existing block on the next dev run (the installed Next's
  `agentUpgrade.md`). Guarded by `next.config.test.ts`.
- **Status:** in force.

## Footer year is read once at module load

2026-10 · in force · evidence: PR #100, `CURRENT_YEAR` in `shared/ui/common/Footer/index.tsx`

- **Context:** oxlint 1.86 `react/purity` flagged `new Date().getFullYear()` called during render and turned
  `oxlint --deny-warnings` red.
- **Decision:** `CURRENT_YEAR` is a module constant. The rule is not silenced: weakening a lint severity to get
  green is out of scope for this template.
- **Consequences:** on a long-lived server the year changes at the next restart or build, not on 1 January.
  Prerendered pages already carry the build-time year.
- **Status:** in force.

## Doc pointers are backticked paths, never `@` imports

2026-10 · in force · guard `docs:check` (`memoryImports`) · evidence: PR #98, PR #99

- **Context:** Claude Code expands a bare `@path` outside a code span as a recursive memory import, and
  `CLAUDE.md` is `@AGENTS.md`. Every session loaded eight files (about 158 KB) before the first prompt, and two
  subagents died of autocompact thrashing.
- **Decision:** every pointer to a file is a code span. The only import is the `@AGENTS.md` line in `CLAUDE.md`;
  the brain files are read on demand.
- **Consequences:** the load closure is `CLAUDE.md` + `AGENTS.md`. `docs:check` refuses an agent-memory import
  anywhere else in either file.
- **Status:** in force.

## Runtime axe scan inside the existing page specs

2026-10 · in force · evidence: PR #97, `e2e/support/a11y.ts`

- **Context:** the static `jsx-a11y` rules read JSX and cannot see what the browser composes from it (contrast,
  a landmark rendered twice, a swallowed label, a target under 24 px). The template had no check at that layer.
- **Decision:** `expectNoSevereA11yViolations(page)` runs `@axe-core/playwright` with `target-size` (WCAG 2.2
  SC 2.5.8, off by default in axe) switched on, failing on `serious` and `critical`. It is called after the
  readiness assertion of the specs that already load the public routes: `e2e/smoke.spec.ts`,
  `e2e/example-form.spec.ts` and, for the not-found route, `e2e/layout-geometry.spec.ts` (once, first width).
  No `test()` block was added, so the suite ceiling in `scripts/gate-tiers.json` does not move.
- **Consequences:** moderate and minor findings are advice that needs a design position a template does not
  have, so they do not fail. There is no allow-list: a rule that cannot hold for a template is recorded here.
  A scan before the page rendered passes by measuring nothing, hence the call sits after readiness.
- **Status:** in force.

## Playwright `failOnFlakyTests` in CI

2026-10 · in force · guard `scripts/check-playwright-gate-config.test.mjs` · evidence: PR #97

- **Context:** with `retries: 2` a test that fails then passes was green, the failure visible only in the report.
- **Decision:** `playwright.config.ts` and `playwright.dev.config.ts` set `failOnFlakyTests: isCI`. A real flake
  is fixed or quarantined with a written reason.
- **Consequences:** preventive here: the last CI logs showed no flaky marker; the flake that motivated it was
  seen in `template-spa-pwa`.
- **Status:** in force.

## zizmor audits the workflows in `security.yml`

2026-10 · in force · guard the `zizmor` job in `.github/workflows/security.yml` · evidence: PR #97

- **Context:** five workflow files outgrew the 2026-07 "only if workflows grow" trigger for a workflow audit.
- **Decision:** a `zizmor` job in `security.yml` runs the SHA-pinned `zizmorcore/zizmor-action` over
  `.github/workflows` with `.github/zizmor.yml` and `min-severity: medium`; the same file backs the local
  command `uvx zizmor@<pinned version> .github/workflows`. No SARIF upload, so it works without code scanning.
- **Consequences:**
  - Online and offline runs grade differently: online, a checkout without `persist-credentials: false` is Low;
    offline it is Medium. `artipacked` is therefore remapped to medium in `.github/zizmor.yml`, so both runs fail
    on it. Every checkout that does not push sets `persist-credentials: false`.
  - `adhoc-packages` is ignored for `ci.yml` as a whole file: the three `npm install -g npm@^11.14.0` steps are
    deliberate and npm cannot be pinned through `package.json`.
  - The job runs on a pull request that changes `.github/**` and weekly, so it is not a required check: a required
    check of a path-filtered job reports nothing on other pull requests.
- **Status:** in force. The `auditor` and `pedantic` personas are outside the default persona and not addressed.

## First-load JS budget: `size:check`, full phase only

2026-10 · in force · guard `scripts/check-bundle-budget.mjs` · evidence: PR #96, `scripts/bundle-budget.json`

- **Context:** nothing bounded the JavaScript a first visit downloads; a heavy import could land unnoticed.
- **Decision:** `npm run size:check` fails when the brotli size of the shared first-load JS, or of the heaviest
  PUBLIC route, passes a limit in `scripts/bundle-budget.json`. It sits right after `build` in
  `verify:enterprise:inner`, so it runs in the full phase and is printed as skipped at phase 0.
- **What is measured:** from the manifests the build leaves (Next 16 prints no table): shared = JS in
  `.next/build-manifest.json` `rootMainFiles`; a route = shared plus its own chunks from `clientModules[*].chunks`
  of its client-reference manifest (`entryJSFiles` is empty under `--webpack`), each file once; brotli default
  quality, 1 KB = 1024 bytes. Public routes come from `.next/app-path-routes-manifest.json` minus `excludeRoutes`,
  so a route a fork adds is inside the budget until someone excludes it on purpose. It fails closed on a missing
  manifest, a missing chunk, no public route or a malformed budget.
- **Baseline (master `ab50035`):** shared 121.18 KB, heaviest route `/[locale]/example-form` 184.43 KB; each limit
  is the measurement + at most 10%, rounded up (134 and 203).
- **Moving a limit:** re-measure on a build, put the number, the build and the date in the commit message, and
  keep the limit at measurement + at most 10%. A number raised to turn a red run green is the failure this gate
  exists to catch. Not covered: `/dev/*`, CSS, images, fonts, lazily loaded chunks.
- **Status:** in force.

## Every GitHub Action is SHA-pinned; workflow tokens default to read-only

2026-10 · in force · guard Dependabot `github-actions` keeps pins current · evidence: PR #93, `.github/workflows/`

- **Context:** a floating `@vN` tag stays movable by its publisher (or whoever takes the account over), and the
  next run executes the new code with our token. Only a commit SHA cannot be moved.
- **Decision:** every `uses:` is a full 40-hex SHA with the resolved version as a trailing comment.
  `ci.yml` and `security.yml` declare `permissions: contents: read` at the top; a job that writes gets its own
  scopes, so a job added later starts read-only.
- **Consequences:** Dependabot updates the SHA and its version comment together.
- **Status:** in force.

## Guards born of the 2026-10 audits

2026-10 · in force · evidence: PR #93, PR #95, PR #96; each guard is the named file

- **Context:** audit rounds reproduced silent holes; each is closed at the cheapest static or unit layer.
- **Decision and guards:**
  - A page under `app/[locale]/**` missing from `app/sitemap.ts`: `app/sitemap.test.ts` walks the pages.
  - `RATE_LIMIT_TRUST_PROXY=first-hop` trusts a spoofable header: a one-time production warning in
    `emitModeWarningOnce` (`shared/lib/middlewareRequest.ts`), covered by its unit test.
  - `scrollbar-gutter: stable` regression: asserted per width in `e2e/layout-geometry.spec.ts`.
  - `catch {}` passed every check: `no-empty` with `allowEmptyCatch: false` in `eslint.config.js`.
  - Pre-commit missed the checker's own files: the `docs:check` trigger (`DOCS_TRIGGER` in
    `scripts/docs-trigger.mjs`, which the commit hook and the iterate chain both run; an inline `grep -qE` in
    `.husky/pre-commit` before that) matches `scripts/docs-check.*` and `package.json` too.
  - A CI `run:` step outside the gate (the 2026-07 "gate lied" class): `docs:check` `ciSteps` against
    `ci.allowedRunSteps` in `scripts/gate-tiers.json`, read per line, block scalars included.
  - A required ruleset context no job produces: `docs:check` `rulesetContexts` against `.github/ruleset.json`; a
    context GitHub renders only at runtime prints one loud non-failing line.
- **Status:** in force. `scripts/docs-check.mjs` is a shared file, byte-identical across the four templates.
Superseded 2026-12-20: the iterate chain no longer runs `scripts/docs-trigger.mjs`; the commit hook is its only caller (`--staged`).

## Playwright `maxFailures: 10` on the gate run and in CI

2026-10 · in force · guard `scripts/check-playwright-gate-config.test.mjs` · evidence: commit `3bdfc64`

- **Context:** measured in a product forked from this template: 22 of 60 pushes went red and a red push ran up
  to 21 minutes against about 5 for a green one, because every failing test waited out its own timeout.
- **Decision:** `playwright.config.ts` caps `maxFailures` at 10 when `isCI || isProdServer`; the desk run against
  `next dev` stays uncapped. `playwright.dev.config.ts` caps the same 10 when `isCI` (it has no production-server
  mode). Each config writes its own `outputDir` (`test-results/e2e`, `test-results/dev`) so
  `--last-failed` never reads the wrong suite's record. 10 beat 5 on one measured break (21 s vs 15 s, twice the
  failing neighbours reported).
- **Consequences:** the cap can stop short of tests it never reached; the push re-runs the whole gate.
- **Status:** in force.

## Docs: ADR-lite, one canonical place per fact, an always-on core of Cursor rules

2026-10 · in force · guard `docs:check`, `scripts/check-version-holds.mjs` · evidence: `AGENTS.md` § Pull requests, brain docs, replies

- **Context:** `AGENTS.md` had grown to 457 lines, this file to 1048, and the mandatory read to about 75 KB; facts
  were restated across files, revisit dates sat in prose where a keyword check read them as deadlines, and nothing
  stopped an agent bumping a held package.
- **Decision:** entries here hold at most 30 lines after the heading and one index row each (`docs:check` holds
  both; context, decision, consequences, status, evidence link); a superseded or wrong decision is deleted, not
  archived, and history lives in `git log -p` and the linked PRs.
  `AGENTS.md` holds rules and pointers (versions in `package.json`, commands in the `README.md` table), one line
  per hold. Revisits are events (an upstream release, a Dependabot PR), not calendar dates; only structured files
  carry dates. Only the `alwaysApply` core of `.cursor/rules` loads on every Cursor turn; the rest load by glob.
- **Consequences:** `docs:check` has no prose-date rule and `check-version-holds` fails on a held package outside
  its range. A fork starts its own decisions file: `README.md` § What your fork does not inherit.
- **Status:** in force.

## Agent limits in a committed `.claude/settings.json`

2026-09 · in force · evidence: commit `c32df99`, `.claude/settings.json`, `AGENTS.md` § Lanes

- **Context:** reopened 2026-09-28 by the owner: the earlier review had deferred it until an agent edited a
  listed file, and public guides now name a deny list as the baseline of an agent setup.
- **Decision:** the file is tracked. It denies in every permission mode (bypass included): reading `.env` files
  other than the example, editing itself, force pushes, `--no-verify`, `git reset --hard`, `git clean -f`. It
  asks before edits of the gate files and of `next.config.ts` and `proxy.ts`. The rule text is in `AGENTS.md`.
- **Consequences:** it is not a security boundary: a rule matches the command as written, so `sh -c`, a full
  binary path or a `git -C` prefix walks past it, and `-uf` or a trailing `-n` still get through (more wildcards
  would catch commit messages). The boundary is the required CI check. Cursor and Codex do not read the file.
- **Status:** in force. Two adversarial passes found `+branch` and `-fu` pushes; `git push -f*`, `git push *+*`
  and `git commit -n*` replaced the space-anchored forms.

## One Dependabot group carries every non-major update

2026-09 · in force · evidence: commit `9d1aeef`, `.github/dependabot.yml`

- **Decision:** one `minor-and-patch` Dependabot group carries every non-major update (a major still opens its
  own PR): two groups both rewrote `package-lock.json`, so the second PR conflicted after the first merged.
- **Status:** in force.

## vitest is held at 4.1.x because the Stryker runner kills nothing under vitest 5

2026-09 · in force · guard `scripts/version-holds.json` · evidence: commits `4e8221c`, `48f68a5`

- **Context:** vitest 5.0.0 plus `@stryker-mutator/vitest-runner` 10.0.0 (2026-08-14, older than vitest 5) runs
  zero tests per mutant: the one-file probe `stryker run --mutate shared/lib/rateLimitCore.ts` kills 0 of 48, and
  the full run scored 2.94% against a 40.24% baseline. Under vitest 4.1.11 the same probe kills 37 of 48.
  Stryker 9.6.1, `coverageAnalysis` and the alias change were ruled out. The sibling Vite templates hit the same
  from 2026-09-14 and returned to 4.1.x on 2026-10-02. Not root-caused further.
- **Decision:** `vitest` and `@vitest/coverage-v8` stay `^4.1.11`; `dependabot.yml` ignores `>=5`. A strength
  gate that cannot fail is worse than a runner one major behind: the weekly job would go red every run and teach
  everyone to ignore it.
- **Lift:** a vitest-runner release dated after 2026-09-03, then `npm install -D vitest@5 @vitest/coverage-v8@5`
  and the probe above; take vitest 5 when it kills mutants, in the commit that drops the Dependabot ignore.
- **Consequences:** the fixes made for vitest 5 stay (they hold on 4.1): `vi.stubGlobal` in
  `scripts/probe.test.mjs`, glob-form `coverage.exclude` (a bare `'app/'` stopped matching as a prefix), and
  `import.meta.dirname` for the `@` alias. jsdom 30 needs Node `^24.15.0`. `.stryker-tmp` sits in `.gitignore`,
  `.prettierignore` and ESLint `globalIgnores`: a crashed run left a sandbox copy that reddened lint.
- **Status:** in force; mutation floor `thresholds.break` 35, measured 40.24.

## Content variance is measured in a browser, not asserted in jsdom

2026-08 · in force · guard `e2e/dev/content-stress.spec.ts`, `e2e/layout-geometry.spec.ts` · evidence: `e2e/support/geometry.ts`

- **Context:** jsdom has no layout, so a unit test can only pin a class string. The first run found defects the unit
  suite could not see: 172 px of overflow from a 40-character unbroken token at 390, a button row 1161 px wide in a
  798 px container at 1440, and 28 px of horizontal document scroll from the header on every route at 390.
- **Decision:** each content-bearing primitive renders once per content state on the dev-only route
  `/dev/ui/content-stress`, and Playwright measures it at 390, 640, 768, 1024 and 1440. The invariants are pure
  predicates in `e2e/support/geometry.ts`, shared with `e2e/layout-geometry.spec.ts`, which measures the assembled
  pages: one definition, two consumers. Text states are `minimal` (one character), `typical`, `long`, `unbroken`
  (the load-bearing one: a sentence wraps on its spaces and hides a missing wrap guard); collections are `none`,
  `one`, `many`. No RTL state, because no RTL locale ships.
- **Consequences:** counts are derived, never literal: the fixture publishes `data-stress-total` and
  `data-stress-components` and the spec compares what it found against them, with a floor and a named state set.
  The fixture is unreachable from `next start`, so it runs under `verify:full`, which the push runs from phase 1;
  `playwright.config.ts` keeps `dev/**` in `testIgnore`, or the production project reports a pass on a 404.
- **Status:** in force.

## The 44 px touch floor is a ratchet, not a redesign

2026-08 · in force · guard `e2e/support/control-targets.ts`, `control-targets.test.ts` · evidence: same files

- **Context:** exactly two rendered sizes sit below 44 across all routes and content states: 40 (`Button`, from
  `h-10` and `size-10`) and 36 (`Input`, from `h-9`). Both are shadcn's default scale, shipped unaltered.
- **Decision:** the gate accepts those two EXACT sizes, each with a reason and an exit condition; any other size
  below the floor fails. Raising the kit to 44 would change the visual scale of every app scaffolded here, which is
  the consuming app's design decision.
- **Consequences:** an acceptance list fails by wrongly accepting, and sabotage never points that way, so the unit
  test is all near-misses: 37, 38, 39, 41 and 42 refused, an icon-only control refused at an accepted height but a
  narrow width.
- **Status:** in force.

## `outline-hidden`, never `outline-none`

2026-08 · in force · guard `e2e/forced-colors.spec.ts` · evidence: `shared/ui/button.tsx`, `shared/ui/input.tsx`

- **Context:** compiled from the installed Tailwind: `.outline-hidden` emits `outline-style: none` plus a
  `forced-colors: active` transparent outline; `.outline-none` emits only the first. Controls here pair the reset
  with a `ring-*` (a `box-shadow`), and forced-colors mode suppresses box shadows, so a Windows high-contrast user
  had no focus indicator (WCAG 2.4.7).
- **Decision:** `outline-hidden` everywhere; the committed browser test emulates forced colors. Restoring
  `outline-none` makes it report `outline=none shadow=none`.
- **Consequences:** `better-tailwindcss/no-deprecated-classes` does not help: both classes are valid and not
  deprecated. The build emits no warning, so on every Tailwind minor bump read the release notes for renamed
  utilities; this one test is the only guard.
- **Button ring offset:** the `Button` base variant omits `ring-offset-background` (`buttonVariants` in `shared/ui/button.tsx`); the
  focus ring comes from `ring-*` and `ring-offset-2` alone, matching the sibling enterprise template. Nothing
  guards it: do not re-add the shadcn default.
- **Status:** in force.

## Tailwind class lint: two rules adopted, `no-unknown-classes` refused

2026-08 · in force · guard the `better-tailwindcss` rules in `eslint.config.js` · evidence: same file

- **Context:** a pre-flight found `no-deprecated-classes` 2 findings, both genuine, `enforce-canonical-classes` 0,
  `no-unknown-classes` 0.
- **Decision:** the first two are `error`. `no-unknown-classes` stays off despite zero findings: in a template its
  failure mode is a false positive on the first hand-written CSS class a fork adds, and `i18n-loading` is applied
  imperatively where the rule cannot see it.
- **Consequences:** zero findings today is no evidence it is safe for what gets scaffolded later.
- **Status:** in force.

## Gate hygiene: no fail-open shape, no second list

2026-08 · in force · guard `scripts/check-coverage.mjs`, `scripts/bench-verify.mjs`, `scripts/ensure-playwright.mjs` · evidence: their tests

- **Coverage dropout:** with an unparseable file in the coverage scope, vitest prints `Failed to parse <file>.
  Excluding it from coverage.` and exits 0, so the percentage describes a smaller set. `check-coverage.mjs` refuses
  on that marker, proven both ways. It is marker-based on purpose: a file-count baseline in a template records the
  count of an empty scaffold.
- **`bench:verify` drifted** from the gate it claimed to mirror (it lacked `check-hooks` and the Playwright browser step). Its step
  list is now derived from the `verify` script and throws on a segment it cannot parse: a second list claiming the
  gate's scope always drifts narrower.
- **`npx` needs `--no-install`** in `ensure-playwright.mjs`: with an incomplete `node_modules` it fetches the newest
  Playwright and installs browsers for a version this repo does not pin.
- **Test budgets follow what the test does:** the `verify-push` CLI cases boot node, npm and node, took seconds
  under a busy worker pool, and timed out at vitest's 5 s default. The describe block carries a 20 s budget
  (the `timeout` option of the CLI `describe` in `scripts/verify-push.test.mjs`). A `skip` was rejected: those cases prove phase routing and exit-code
  passthrough, the thing a silent pass would hide.
- **Status:** in force.

## Cross-engine coverage is opt-in and scoped

2026-08 · in force · guard `scripts/check-cross-browser-selection.mjs` · evidence: `e2e/support/cross-browser.ts`

- **Context:** three engines on every spec triple the local e2e wall-clock, and a WebKit font-metric difference in
  an unrelated spec would fail a push for a reason unrelated to the change.
- **Decision:** `CROSS_BROWSER=1` adds Firefox and WebKit projects, `testMatch`-scoped to the geometry specs. The
  first run found a rule defect no reasoning had: Firefox reports `clientWidth: 0` for an inline `<label>`
  (CSSOM gives non-replaced inline elements a zero client box), so every label read as 176 px of overflow in one
  engine. The rule now exempts exactly `display: inline`, tested both ways.
- **Consequences:** a `testMatch` that matches nothing collects zero tests and reports success, so the selection
  check asks Playwright whether every configured project has work and fails closed on a report it cannot read.
- **Status:** in force.

## Complexity ratchet: thresholds above the measured ceiling, production code only

2026-08 · in force · guard five ESLint core rules in the complexity ratchet block of `eslint.config.js` · evidence: the measured table in the comment above it

- **Decision:** `complexity` 15, `max-depth` 4, `max-params` 6, `max-lines-per-function` 130, `max-lines` 200 gate
  `app`, `features`, `shared` and `i18n`. The thresholds sit above the measured ceiling (12 / 3 / 5 / 102 / 143),
  so the gate is clean on day one and fires only on drift. Tests and `shared/lib/test-utils` are exempt on
  purpose: a `describe` block is one function to these rules, and table-driven suites are long by design.
- **Consequences:** when a threshold fires, split the function. Raising a number needs a fresh measurement in the
  commit message.
- **Status:** in force.

## Mutation testing is a weekly strength gate, outside `verify`

2026-08 · in force · guard `stryker.config.json` `thresholds.break: 35`, `.github/workflows/mutation.yml` · evidence: `stryker.config.json`

- **Context:** coverage cannot say whether tests would CATCH a wrong implementation. The baseline run scored
  40.21% (228 of 567 mutants killed, 194 in code no test covers) against a green 85% coverage floor; the latest
  run on Stryker 10.0.0 with vitest 4.1.11 scored 40.24%.
- **Decision:** `npm run test:mutation` runs weekly (cron and dispatch), not in `verify`: a full run costs 2m28s
  locally and more on CI. The floor of 35 is a floor of record: raise it after a good run, never lower it to
  go green. The scope mirrors coverage (`features`, `shared`, `i18n`); `app/` is out of both, so route handlers
  and Server Actions are invisible to this score and the Playwright suite covers them.
- **Consequences:** the score measures only the kill side; an over-strict test that rejects a legitimate
  implementation is for review. `.stryker-tmp` and `reports` are gitignored and `.env*` is in `ignorePatterns`
  (Stryker does not read `.gitignore`). The runner's tree is in the fail-closed audit; a high advisory there gets
  an override floor with a major cap, not an allowlist entry. Why vitest is held, and why the runner uses the `forks`
  pool: their own entries above.
- **Status:** in force.

## The gate ladder: each tier is a superset of the one below

2026-07 · in force · guard `scripts/gate-tiers.json`, `bench:verify` · evidence: `AGENTS.md` § The tier law

- **Context:** `verify:enterprise` ran `npm test` without `--coverage`, so the thresholds in `vitest.config.ts`
  were unenforceable locally while CI enforced them; CI also ran an audit that existed nowhere locally.
- **Decision:** three tiers, each a superset of the one below: the offline gate; the CI gate chain, which a Dependabot
  pull request runs; and a full tier that also runs the dev smoke. Which moment runs which is in the tier law, not here.
  `smoke:dev` stays out of `verify:ci` (a cold Turbopack boot costs 10-30 s) and joins the push from phase 1.
  `playwright.config.ts` keeps `testIgnore: 'dev/**'`, or the production project runs the Turbopack smoke
  against `next start`, where it can pass and make the coverage an illusion.
- **Consequences:** the offline gate is slower (coverage instead of a bare pass).
- **Status:** in force.

## The gate chain has one readable home

2026-10 · in force · guard `scripts/docs-check.mjs` · evidence: `scripts/docs-check.test.mjs`, `scripts/gate-tiers.json`

- **Context:** the stage order was retold by hand in 31 places, unchecked: a comment dropped a stage.
- **Decision:** `checks.<name>.chain` is derived from the script and `docs:check` fails on any difference
  (deleting the view left pointers without a page). Elsewhere a file names a script and its purpose and points
  at the view. A line outside it also fails when it names 3 or more distinct stages, or composes a script
  whatever the count (a count of 3 never saw a pair): two of its parts (`a then b`, `x = a && b`) at most 2
  words apart, or the script and one part (`x runs a`) at most 4, in one sentence. Names come from the repo
  (multi-step scripts, their steps, `docs.stageWords`). The script is read by its own name, never by a word
  filed under it, and must be strong; of two parts, one must be, unless `&&` or an arrow joins them. Strong:
  in code or after `npm run`; spelled with a separator; a stage word no script or step spells (`eslint`, also
  a step, stays ordinary until it is in code); adjacent names are one unit, strong when any is. Read: docs
  (fences, tables, this file), workflow names and comments, `.husky/*` comments, `gate-tiers.json` prose.
- **Consequences:** a false positive costs a reword, never an allowance; the windows and `RETELLING_MIN_STAGES`
  move only on a measurement (places of the old tree caught, lines flagged on the rewritten tree):

| rule                                                 | caught of 31 | flagged |
| ---------------------------------------------------- | ------------ | ------- |
| 3+ stages (before)                                   | 24           | 0       |
| 2+ stages                                            | 28           | 45      |
| two stages and a connector (`&&`, `->`, `+`, `then`) | 15           | 5       |
| shipped                                              | 29           | 30      |

- **Status:** in force. Of the 30, 21 state what a script is made of; 9 are ordinary (lists, prohibitions,
  history). Not caught: the pre-commit hook's steps (no script), one command and its flags, a spread beyond
  the windows in words, lines or sentences, two bare words with no mark, script comments, code, issue
  templates, app copy, a one-name statement in a `gate-tiers.json` description (read without its key), a
  one-name alias statement in prose (a line saying one script is an alias of another). `docs:check` runs
  inside `verify` here too, because it ran only at pre-commit and weekly.

## Advisory exceptions are data; an allowance is the last resort

2026-07 · in force · guard `audit:gate`, `scripts/audit-allowlist.json` · evidence: commit `9cf441c`

- **Context:** a high advisory on `brace-expansion` was allowlisted on the belief nothing could be bumped; true of
  the direct dependencies, wrong of the transitive one. npm's `fixAvailable` suggested a major downgrade of a lint
  plugin.
- **Decision:** `audit:gate` fails on every high or critical advisory, an expired allowance, an allowance whose
  advisory vanished, and its own inability to finish. Lowering a threshold is not available; a written reason with
  an expiry is. Read the advisory's fixed range, not `fixAvailable`. Removing an allowance and adding its override
  are one commit: the stale check fails the gate the moment the override lands.
- **Consequences:** security floors in `package.json` `overrides` are written `">=fixed <next-major"`, never
  uncapped (an uncapped one aged into its own advisory's vulnerable range). Do not remove a floor to quiet npm.
- **Status:** in force; the allowlist was empty at this entry and is empty again. Its one dated entry,
  `GHSA-fc5q-39xc-vjpf` (picomatch, high, taken 2026-11-18), was removed on 2026-11-19: GitHub withdrew the advisory
  on 2026-11-18 (`withdrawn_at` 15:38:56Z), npm stopped reporting it, and the stale check failed every push until
  the entry went.

## The gate runs from a clean clone: `check-build-env`

2026-07 · in force · guard `scripts/check-build-env.mjs` · evidence: `README.md` § Environment Variables

- **Context:** the production build requires `NEXT_PUBLIC_APP_URL`, and `.env.example` once suggested
  `http://localhost:3000`, which `shared/lib/env.ts` rejects in production, so the repo's own instructions gave a
  red gate with a Zod trace and no hint.
- **Decision:** `.env.example` carries the reserved `.invalid` placeholder; `scripts/check-build-env.mjs` runs
  before the build and prints the one-line remedy. It loads `.env*` through `@next/env`, the loader `next build`
  uses (Node alone would report "not set" for a value in `.env.local`), so `@next/env` is an explicit
  devDependency whose pin matches `next`; it is CommonJS, so the default import is destructured.
- **Consequences:** the production check is unchanged; cloning needs one copy-the-example step next to
  `npm run prepare`.
- **Status:** in force.

## ESLint 10, with `$eslint` overrides and a literal `settings.react.version`

2026-07 · in force · guard `eslint.config.js` (trailing settings block) · evidence: the comment on that block, `package.json` `overrides`

- **Context:** the 9.x line ends its support on 2026-08-06, and `eslint-plugin-react`, `eslint-plugin-jsx-a11y` and
  the transitive `eslint-plugin-import` still cap `eslint` at `^9` in their peers.
- **Decision:** ESLint 10 with three `overrides` entries mapping those plugins' `eslint` to `$eslint`. `npm install`
  and `npm ci` both pass without `--legacy-peer-deps`, which a hardened `.npmrc` rules out as a permanent posture.
  `settings.react.version` is `'19.2'`, never `'detect'`: `eslint-plugin-react` resolves `'detect'` through
  `context.getFilename()`, which ESLint 10 removed. `eslint-config-next` sets `'detect'` for its own patterns, so
  pinning only our block is not enough: a trailing config object with no `files` key repeats the pin and wins.
- **Consequences:** an install that fails on these peers is the signal to re-check the override, not to add a flag.
  A config that lints nothing looks like a clean run, so it was checked once to be live: 57 rules active, 9 plugins
  loaded on a real source file. Hold and lift: `scripts/version-holds.json` (`eslint`, `@eslint/js`).
- **Status:** in force.

## `no-magic-numbers` ignores HTTP status codes

2026-07 · in force · guard `@typescript-eslint/no-magic-numbers` in `eslint.config.js` · evidence: same file, `scripts/lint-config.test.mjs`

- **Context:** enabling the rule gave 54 findings, mostly `{ status: 404 }` in route handlers and Next's own
  `images.deviceSizes` table. A status code is a universal table and self-documenting at the use site.
- **Decision:** the rule blocks the gate. It ignores -1, 0, 1, 2, the units 60, 100 and 1000, and a listed set of
  HTTP status codes; `*.config.{ts,js,mjs}` and test files are exempt. Naming twenty status codes would move an
  HTTP table into our vocabulary and buy nothing.
- **Consequences:** five real values survived and were named, because the bare number hid intent: the CSP report
  field truncation, the nonce byte length, the digest length of the rate-limit key hint that reaches a log line, and
  the user-agent slice in the anonymous rate-limit key (it bounds bucket cardinality against a spoofed user agent).
- **Numeric literal types:** `ignoreNumericLiteralTypes` is on, because `type Gap = 3 | 5` is a name already and the
  rule asked for a constant behind each number. A union written inline in a property type (`max?: 4 | 5`) still
  counts, so name it as an alias; `scripts/lint-config.test.mjs` pins the alias, the same numbers used as values and
  the inline union.
- **Status:** in force.

## Constants only for a second call site or an external contract

2026-05 · in force · guard `@typescript-eslint/no-magic-numbers`; `.cursor/rules/constants.mdc` · evidence: `shared/constants/index.ts`

- **Context:** this template has little string duplication. The only strings that must stay in lock-step across
  files are the CSP `Reporting-Endpoints` name and the `/api/csp-report` path; drift silently drops violation reports.
- **Decision:** `CSP_REPORTING_ENDPOINT_NAME` and `API_PATHS` live in `shared/constants/` (`next.config.ts` and
  `shared/lib/cspHeader.ts` read them). Extract a string or number only with 2+ call sites or an external contract;
  single-use, self-documenting values, i18n keys and the scaffold's seed examples stay inline. Constants are
  `as const` objects, never `enum`.
- **Consequences:** a fork that deletes more than half the constants in its first product slice is the signal that
  the pattern does not fit its flow.
- **Status:** in force.

## External data is parsed at the boundary with Zod

2026-05 · in force · guard `.cursor/rules/resilience.mdc` · evidence: `shared/lib/api/safeFetch.ts`, `app/actions/example-form.ts`

- **Context:** `await fetch()` in a Server Component returns an untyped `Response`, a Server Action returns an
  unchecked shape to the client, and `request.json()` is `unknown`.
- **Decision:** route-handler input and output, Server Action input (`formData` schema) and output (a result
  schema), and RSC `fetch()` calls (through `safeFetch(url, schema)`) are parsed with Zod. Reference
  implementation: `app/actions/example-form.ts`. Not for trusted same-process calls or throwaway prototypes.
- **Consequences:** no bundle cost (Zod is already a dependency), about 50-200 microseconds per parse, and
  schemas that duplicate back-end types, which is acceptable for a small team.
- **Status:** in force. Opt-in per boundary for a fork.

## Content Security Policy: nonce on dynamic routes, `'unsafe-inline'` on ISR routes

2026-05 · in force · guard `proxy.test.ts`, `next.config.test.ts` · evidence: `applyProxyCsp` in `proxy.ts`, `shared/lib/cspHeader.ts`

- **Context:** Next 16 emits inline `self.__next_f.push(...)` scripts into prerendered HTML at build time. A cached
  ISR page cannot carry a per-request nonce ("Nonces only support dynamic routes" in the Next CSP guide), and a hash
  list is impractical because the payload differs per page.
- **Decision:** two policies. ISR and static document routes get `script-src 'self' 'unsafe-inline'` from
  `next.config.ts` `headers()` (`buildStaticContentSecurityPolicy`), together with HSTS in production, frame options,
  COOP/CORP, Permissions-Policy and `Reporting-Endpoints` pointing at `/api/csp-report`. `/api/*` and `/dev/*` get
  `script-src 'strict-dynamic' 'nonce-<random>'` from `proxy.ts` (`buildContentSecurityPolicy`), with the nonce
  forwarded in `x-nonce`. The rest of the static policy bounds the ISR surface: `frame-ancestors 'none'`,
  `object-src 'none'`, `base-uri 'self'`, `connect-src 'self'`, `form-action 'self'`.
- **Rejected:** a nonce on document routes. Tried through `intlMiddleware`: the production HTML had 0
  `<script nonce>` attributes, the header announced a nonce nothing matched, all 8 inline scripts were blocked and
  hydration broke.
- **Consequences:** `'unsafe-inline'` weakens the ISR surface. The prerendered HTML carries no user input in inline
  scripts by design; a fork that puts user-generated content into an ISR route must escape strictly or move that
  route to a dynamic one with the nonce policy. `X-XSS-Protection` is omitted (deprecated).
- **Status:** in force.

## `web-vitals` is an explicit dependency next to `next/web-vitals`

2026-05 · in force · evidence: `package.json`, `app/WebVitalsReporter.tsx`

- **Context:** `next/web-vitals` wraps the raw package and does not expose attribution metrics. Two of six voters
  called the addition speculative; four accepted it as trivial (about 5 KB, no runtime cost).
- **Decision:** `web-vitals` stays a direct dependency so a fork can read attribution without a new install.
  `experimental.webVitalsAttribution: ['LCP', 'INP', 'CLS']` (`next.config.ts`) is the Next-side half: Next
  documents attribution as off by default and enabled per metric; this list is the set that carries it here.
- **Consequences:** revisit when a fork has built and never imports the raw package: then remove it.
- **Status:** in force; no fork data yet.

## Rejected, and the event that reopens each

2026-05 · in force · evidence: the 2026-05-23 decision panel; sibling `template-rn` carries the same register

- **React Compiler (`experimental.reactCompiler`):** vetoed on unanswerable evidence. facebook/react issues
  #35105 and #35644 (silent bailouts) were open and unconfirmed. Reopen when both close and a named app above
  100K monthly users publishes that they are ruled out. The Compiler's correctness rules already fire through
  `eslint-plugin-react-hooks`.
- **Lighthouse CI:** 3 URLs x 3 runs x 2 form factors is 18 runs, 9-18 minutes on every `verify:enterprise`.
  Reopen when `verify:enterprise` is the pre-PR gate AND a fork shows a regression LHCI would have caught, then
  scope it to one URL, three runs, desktop.
- **React Doctor as a `lint-staged` PR gate:** a project-level scan is not a staged-file linter. Reopen when it
  ships 1.0 AND a fork has a dated bug it would have caught, as an ad hoc `npm run doctor` plus a SHA-pinned
  action in `--offline` comment-only mode, never blocking.
- **Zstd compression:** Safari support landed in 26.3; global support was 79 of 100 in 2026-05 and 84 of 100 on
  2026-11-14 (caniuse usage share). Brotli stays mandatory. Reopen at 80 of 100 (met on 2026-11-14) AND when
  Next exposes per-route encoding negotiation (not met on 2026-11-14: `next start` compresses with gzip only,
  https://nextjs.org/docs/app/api-reference/config/next-config-js/compress). Recorded 2026-11-14 on the static
  JS and CSS of a production build (57 files, 1,200,327 bytes): Brotli 11 gives 331,858 bytes, zstd 19 gives
  355,422 (7% more) and gzip 9 gives 379,415, so zstd would not shrink the static payload.
- **Not applicable to web:** memlab, why-did-you-render, `react-native-flipper`, `vite-plugin-bundlesize`
  (reasons in `template-rn`'s register; `size:check` covers the bundle here).
- **Status:** in force.

## ESLint and Oxlint are layered, and the type-aware presets sit after the Oxlint block

2026-04 · in force · guard `npm run lint` · evidence: `eslint.config.js`, `.oxlintrc.json`

- **Context:** `eslint-plugin-oxlint` `flat/all` switches off every ESLint rule Oxlint implements, including rules
  `.oxlintrc.json` never enables. While Oxlint did not load `jsx-a11y` and `nextjs`, no linter checked 36 a11y
  and 21 `@next/next` rules at all.
- **Decision:** Oxlint loads `react`, `typescript`, `jsx-a11y` and `nextjs`. ESLint runs `eslint-config-next`, then
  `flat/all`, then `strictTypeChecked` and `stylisticTypeChecked` inside the TypeScript block so they come AFTER
  the Oxlint block. `no-misused-promises` sets `checksVoidReturn.attributes: false` for React handlers;
  `@ts-ignore` is banned and `@ts-expect-error` needs a description. Each carve-out (`next.config.ts`, `proxy.ts`,
  `app/**/route.ts`, tests) has its reason in `eslint.config.js`.
- **Consequences:**
  - Suppressions carry a reason: `eslint-comments/require-description` and `no-unlimited-disable` are errors;
    `no-unused-disable` is off because `--max-warnings 0` already fails on ESLint's own unused-directive report.
  - Oxlint's `control-has-associated-label` cannot see inside components, so an icon-only button needs an
    `aria-label` by convention.
  - `func-style: expression` is not enabled: routes, `proxy` and Server Actions use `export async function`.
- **Status:** in force.

## i18n is next-intl SSR with a `[locale]` segment

2026-04 · in force · guard `i18n/request.test.ts` · evidence: `i18n/routing.ts`, `AGENTS.md` § Architecture and contracts

- **Context:** a client-only i18next setup produced a flash of untranslated content and could not localize
  `generateMetadata`, canonical URLs or sitemap `hreflang`.
- **Decision:** `next-intl` with `i18n/routing.ts` (`defineRouting`), `i18n/request.ts` and `i18n/navigation.ts`;
  document routes live under `app/[locale]/`; `proxy.ts` composes the next-intl middleware with the nonce CSP and
  the rate limit. Server Actions translate through `getTranslations`. The single message source is
  `messages/<locale>.json`; the locale set is `['en']`, and a new locale needs `routing.locales` plus its file.
- **Consequences:** the locale layout is the root layout, and where the title template lives follows from that:
  see the next entry.
- **Status:** in force.

## The locale layout is the root layout and the locale comes from `next/root-params`

2026-11 · in force · guard `i18n/request.test.ts`, `app/[locale]/layout.test.tsx`, `shared/lib/pageMetadata.test.ts`, `app/actions/example-form.test.ts` · evidence: `.cursor/brain/EXTENSIONS.md` § 5b, next-intl's article on `next/root-params`

- **Context:** next-intl marks `requestLocale` (the request config) and `setRequestLocale` (static rendering)
  deprecated ("Please migrate to `next/root-params`"), and `@typescript-eslint/no-deprecated` reports every use.
  The template kept both behind a suppression, reading the move as a routing migration, not a lint fix; the cost
  was a suppression at every use and a lint failure for any use that had none.
- **Decision:** make the migration. The layout file directly under `app/` is deleted and `app/[locale]/layout.tsx` is the root layout
  (`<html lang={locale}>`, fonts, `WebVitalsReporter`, `Providers`, `metadataBase`, title default and template).
  `i18n/request.ts` reads `locale` from `next/root-params`, validates it with `hasLocale` and falls back to the
  default; no page or layout calls `setRequestLocale`. `app/dev/ui` has a root layout of its own. The installed
  Next needs no flag for the getter (its config warns that `experimental.rootParams` "is no longer needed"). The
  type check generates the route types before it runs (the chain is in `scripts/gate-tiers.json`), because the
  getter is typed only after generation and a fresh clone has no `.next`.
- **Consequences:** `<html lang>` follows the locale (it was a fixed `en`). `title.template` does not reach the
  page of its own segment, so `buildPageMetadata` states the home title in full (`title.absolute`) and the pages
  below the locale root stay bare. A Server Action, a Route Handler and a metadata image cannot read root params
  (Next throws there) and pass the locale: the example form sends it and the action validates it. Next serves
  its built-in 404 for an unmatched URL in a default document (no `lang`, no theme) when the root layout sits
  under a dynamic segment, so `app/[locale]/[...rest]/page.tsx` raises the 404 inside the layout. The server
  response for that 404 is status 404 with `<html id="__next_error__">` and an empty body, and the localized 404
  appears only after hydration; the old tree served Next's built-in 404 text inside `<html lang="en">` in the
  server HTML.
- **Status:** in force.

## Rate limiting runs in `proxy.ts`; the limiter core is Edge-safe

2026-04 · in force · guard `shared/lib/rateLimitCore.test.ts`, `proxy.test.ts` · evidence: `shared/lib/rateLimit.ts`

- **Context:** `server-only` does not run in the proxy bundle or in Vitest.
- **Decision:** the limiter applies to `config.matcher` paths when the request is `/api/**` or is a POST that Next
  runs as a Server Action (a `next-action` header, or a form content type), so document-route Server Actions are
  covered however they are posted. The default is the in-memory `rateLimitCore`
  (prune plus cap); with `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` set it is the distributed
  `shared/lib/upstashRateLimit.ts`. `rateLimit.ts` re-exports the core behind `import 'server-only'` for Node
  imports; `proxy.ts` and Vitest import `rateLimitCore.ts` directly; `shared/lib/index.ts` does not re-export the
  limiter, so `server-only` never reaches a client barrel.
- **Consequences:** `/dev/*` returns 404 in production from the same `proxy.ts` (`proxy.test.ts` covers it); this
  replaced mutating `config.entry` to drop `/dev` chunks, which broke on upgrades.
- **Status:** in force.

## Build and styling basics: webpack build, Tailwind v4, lockfile root, named vendor chunks

2026-03 · in force · evidence: `package.json` `build` and `browserslist`, `outputFileTracingRoot` in `next.config.ts`, `app/globals.css`

- **Webpack build.** `next build` defaults to Turbopack in Next 16, but this repo has a custom `webpack()` hook for
  vendor chunking and the bundle analyzer, so `build` and `build:analyze` run `next build --webpack`. `build:turbo`
  is an optional experiment.
- **Vendor chunks.** Production `splitChunks` uses named groups (React, Next, Zustand, UI, `i18nVendor`, form,
  `common`) so a dependency upgrade does not reshuffle critical vendors into anonymous chunks.
- **Tailwind v4.** Configuration lives in `app/globals.css` (`@import 'tailwindcss'`, `@theme inline`, tokens);
  there is no `tailwind.config.ts`. PostCSS runs `@tailwindcss/postcss` only, and `tw-animate-css` replaces
  `tailwindcss-animate`. Its core depends on Chrome 111, Safari 16.4 and Firefox 128
  (https://tailwindcss.com/docs/compatibility), so `browserslist.production` in `package.json` is Next's
  default list with Firefox raised from 111 to 128.
- **Parent lockfile.** Under a parent folder with another lockfile Next can pick the wrong workspace root, so
  `next.config.ts` sets `outputFileTracingRoot` and `turbopack.root` to the package directory.
- **Lint.** Next 16 removed `next lint`, so `npm run lint` calls the linters directly.
- **Status:** in force.

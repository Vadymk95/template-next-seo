# Verification — when to run what (agents & humans)

**Goal:** match checks to the MOMENT. The tier law itself lives in `AGENTS.md`, Invariants #3 —
one place, everything else points. This file holds the mechanics and the phase table. The stages each
gate script runs: `scripts/gate-tiers.json` (`checks.<name>.chain`), not repeated here.

## The moments and their commands

- **Iterate — `npm run verify:iter`**: the hooks check first (a clone without git hooks fails here, not at a push that runs no gate),
  the cheap static checks (the type check is incremental, and it first drops generated route types that name a
  deleted route), then ESLint, type-aware, on the files the working tree changed against HEAD (tracked changes and
  untracked files, deleted ones left out; `scripts/lint-changed.mjs`), then what the commit hook would refuse, on
  those same changed files: a logic file with no test beside it (`scripts/check-test-siblings.mjs --changed`; a test
  on disk counts here, the hook wants it staged), a file that is not formatted (`scripts/format-changed.mjs`) and
  the docs drift when a docs-class file changed (`scripts/docs-trigger.mjs`, the one place that condition lives; the
  hook runs it with `--staged`), then only the tests reachable from the uncommitted diff, then the layer-scope
  test by name (stages: `scripts/gate-tiers.json`). Seconds; run after every change. Deliberate properties:
    - while `package.json` or a vitest config is dirty, `--changed` runs the FULL suite. The force-rerun triggers
      are literal paths anchored at the repository root (`forceRerunTriggersFor` in `vitest.config.ts`): the
      runner's defaults match a directory of that name, never the file, and a `**` stops at a dot-directory
      such as `.worktrees/`, so a checkout there ran 0 of 64 test files. That edit alone costs the whole suite
      (~18 s), over the 15 s iterate budget by design;
    - `--changed` follows the import graph only, so cross-cutting suites surface at the push chain, not during
      iteration. The one exception is `scripts/mutation-scope.test.mjs`: it reads config files as text, nothing
      imports it, so the chain runs it by name (0.85 s alone) and a new top-level layer fails here, not at the push;
    - the ESLint cache follows the Tailwind stylesheet. Both Tailwind rule families open `app/globals.css`
      themselves and the cache keys on the file and the resolved config only, so `eslint.config.js` puts a
      fingerprint of that stylesheet, the local files it `@import`s and the installed version of each package
      it imports (`tailwindcss`, `tw-animate-css`; read from the nearest `node_modules` above the importing
      file) into `settings` for `**/*.tsx` (`scripts/css-fingerprint.mjs`). A stylesheet edit or a package
      upgrade re-lints those files and nothing else, so there is no `.eslintcache` to delete by hand. The
      package's files are not hashed: a patched copy with the same version is not seen;
    - generated route types that name a deleted or renamed route are dropped before `tsc` (a file that
      imports a module that is gone; the declaration files `next-env.d.ts` imports stay), because Next
      rewrites them only while `next dev` or a build runs; `next typegen` then writes the current ones, which
      is what types `next/root-params` in a clone that has no `.next` yet. The staged-file autofix of a commit
      reads the same generated types and runs before the repo-wide pass, so in a clone that never ran
      `typecheck`, `dev` or a build, the first commit that stages a file importing `next/root-params` fails with
      `no-unsafe-*` errors until `npm run typecheck` has run once;
    - `.cursor/` is ignored by both linters: it is tracked for rules and templates, and an agent's scratch
      script there would otherwise red the chain.

  One touched spec: `npm run e2e:one -- <spec>`.
- **Measure — `npm run verify:measure [-- <spec>]`**: build + look (optionally one prod-mode spec
  on a free port). Legal at ANY moment, unlimited runs — a measurement is work, not a violation.
  It deliberately runs no lint/types/tests: measuring is not verifying.
- **Commit — the pre-commit hook**: staged autofix, the TDD sibling gate for logic files (a `.tsx`
  page or component is exempt), oxlint over the repo and the docs check when docs are staged (the list is
  `.husky/pre-commit`). Nothing to run by hand. Repo-wide formatting and types are the push's to report:
  a commit can leave drift there, and the push (either phase) reports it.
- **Push — `npm run verify:push` (the pre-push hook runs it)**: PHASE-AWARE, see the table below. The
  push runs the whole gate whatever the diff holds.
- The full chains (the offline gate, the CI gate and the full tier) belong to the push hook, and the CI gate
  to a Dependabot pull request in CI — they are not desk tools and are never run by hand. The whole gate
  with its three engines is the push's: `npm run verify:full` by hand runs chromium only, so use
  `GATE_PHASE=full git push`.

### After a red push: re-run only what failed

Both Playwright configs cap failures (`maxFailures`) on the gate run and in CI, and each writes
`.last-run.json` to its own `outputDir` — see `AGENTS.md` § the tier law and `DECISIONS.md`
§ "Playwright `maxFailures: 10`". The re-run after a fix, production-mode suite (`npm run build` first in both cases):

- **The red stopped at the cap**: `PLAYWRIGHT_PROD_SERVER=1 npx playwright test <failed spec files from the red output>`
- **The red finished under the cap**: `PLAYWRIGHT_PROD_SERVER=1 npx playwright test --last-failed`

Name the files rather than reaching for `--last-failed` by default: after a capped stop,
`.last-run.json` also lists every test the run never reached, so `--last-failed` re-runs most of
the suite instead of only what failed.

- **Dev smoke**: `npx playwright test --config playwright.dev.config.ts --last-failed`

**A flaky test is a red run in CI.** Both configs retry twice in CI only (`retries: isCI ? 2 : 0`) and set
`failOnFlakyTests: isCI`, so a test that fails and then passes on a retry fails the job and is listed as
`flaky` in the report, instead of passing green with a hidden failure. Off CI there are no retries and the
flag is off. The remedy for a flaky test is to fix its cause or quarantine it with a written reason and an
exit condition, never to drop the flag. Both configs are guarded by
`scripts/check-playwright-gate-config.test.mjs`.

**A quarantine is a capped, dated loan.** An unconditional way to switch a test off (a skip, an
expected failure) carries `quarantine until YYYY-MM-DD` plus the reason, and the date is at most 30 days out
(`QUARANTINE_MAX_DAYS` in `scripts/docs-check.mjs`). The date
is the first RED day, UTC: the check goes red ON the date, not the day after, so a loan never gets a free
extra day. A focused test (`.only`) never lands at all: `vitest.config.ts` sets `allowOnly: false`, so the
runner itself refuses it wherever the suite runs, and `docs:check` (part of the gate on every push, and the weekly
Docs job) holds the quarantine rule. `verify:iter` runs `docs:check` only when a docs-class file changed, so it
does not flag a marker; the push does.

## Phases — what a push proves, and the trigger that adds more

`scripts/gate-tiers.json` `"phase"` decides; `scripts/verify-push.mjs` dispatches; the skip is
printed on every phase-0 push. A repo with `.template-origin.json` (the record a fork carries) runs the whole gate from its first push whatever `"phase"` says; phase 0 is this template repository only, and `AGENTS.md` § Commands (exact) › _The tier law_ owns the rule. `GATE_PHASE=full` overrides per run (how gate machinery itself is
pushed): it runs every stage, but Prettier still reads `.prettiercache`, so it is not a clean run
(`rm -f .prettiercache && GATE_PHASE=full git push` is; CI starts without the cache). Phase 1 runs `verify:full` in the push; a pull request in CI runs `build`, and a Dependabot one runs `verify:ci`.

The harness's own tests live in gatelaw, not here: `.gatelaw.json` lists the scripts `gatelaw sync` copied in and the
tests it removed. The three that scan every file under `scripts/` (`output-limits`, `self-test-capture`,
`is-entry-point`) are synced copies, so they still run here. The tests that read this repository stay and run in
`npm test`, `npm run verify` and CI like any other: the `*.repo.test.mjs` halves of the tests that split, and the
guards over this repository's configs. No push leaves a test out.

| Check | Runs at phase 0 (this template repository) | Added when (the trigger) |
| --- | --- | --- |
| the phase-0 push gate (`verify:scaffold:push`) | yes — every push, ~10s | day one |
| production build in the gate | no | a fork's first push (the marker), or phase 1 |
| first-load JS budget (`size:check`) | no — it reads the build | same; limits and how to move them: `DECISIONS.md` § "First-load JS budget" |
| prod-mode e2e | no | same — a fork has routes and browser specs from its first commit |
| Turbopack smoke (`smoke:dev`) | no — only the push runs it, a Dependabot pull request does not | same: the push runs it |
| coverage thresholds | already on (suite ships with real tests) | — |
| cross-browser geometry (Firefox, WebKit) | no — `CROSS_BROWSER=1` is set by the push | same: the push runs every engine |
| mutation score (weekly CI) | unchanged by phases | — |

The full-gate push builds in production, so it needs a non-localhost `NEXT_PUBLIC_APP_URL`. The `.invalid` placeholder in `.env.example` keeps the gate green but bakes a fake origin, so a build you deploy needs the real one; the first deploy to a host that assigns its address only then needs two builds (`EXTENSIONS.md`, Phase 7 "Build once per environment").

Measured here (`.gate-trace.log`, 2026-08-30 → 2026-09-11, 17 `verify:push` rows): a phase-0 push 9.9-12.7 s
on seven runs, 20.7 and 33.7 s on two 2026-09-07 runs; the full chain (`GATE_PHASE=full`, phase 1, or any push from a fork)
23.4-30.2 s on 2026-08-30 and 37.7 s on 2026-09-06 — the `push` budget in `gate-tiers.json` is 45 s (the slowest observed full chain plus ~20%; the p90 of
the 17 rows = 33.7 s, plus ~20 %, rounded to 5 s); `verify:measure` 12.0 s (18.7 s on a failing run); the
mutation run 2m28s (`mutation.yml`).

`verify:iter` with the ESLint leg and the layer-scope test (2026-10-29, 12 cores shared with other work at a load
of 8 to 11, five runs per case): a docs-only change 3.1 s (median); one changed component 8.3 s on the first run,
ESLint cold on that file, and 4.6 s on the re-runs (median of four); ten changed files 9.9 s and 5.4 s; an
unchanged tree 2.7 s (three runs). With `package.json` dirty the whole suite runs: 17.6 s of test time at a lower
load, 27.9 s at a load of 18 to 21. The iterate budget is 15 s (`scripts/gate-tiers.json`).

The superset rule and the push/CI split: `AGENTS.md` § the tier law; why: `DECISIONS.md` § "The
gate ladder".

## The tracer — how it works (the RULES it enforces are the tier law)

Every `verify:*` and `test:e2e` run appends one TSV row to `.gate-trace.log` (gitignored);
`npm run trace:report` turns rows into findings — a forbidden stage run standalone, a run over its
moment's budget, a code check against a docs-only change, a push from a linked worktree. Moments,
budgets and classes are DATA in `scripts/gate-tiers.json`; the analyser names no stage, so the
discipline changes by editing that JSON. Telemetry sees WHO ran WHAT and HOW LONG; whether a check
CAN fail is mutation-proving's job, not the tracer's.

The push runs its steps through the runner in `scripts/bench-verify.mjs`: wrappers and `npm run` hops are followed, so
a push writes one row, `verify:push`. It prints one line per step and a verdict naming the step that failed.
`npm run bench:verify -- --run <script>` runs any script's steps the same way.

A row holds eleven tab-separated fields: time, label, duration in ms, exit code, branch, toplevel, worktree kind, change
class, phase, then `head` (the full sha of HEAD when the run started) and `failedStep` (the step the runner named when
the run went red; empty on a pass).
`trace:report` ends with the push ledger, the last 20 pushes with time, verdict, failed step, duration and head; a row
from before a column shows `-` there. Every traced label belongs to a moment in `scripts/gate-tiers.json`: `docs:check`
fails on one that does not.

The coverage step prints the four totals (the `text-summary` reporter), not a row per file; a missed threshold is still
named. The per-file table, on demand: `npx --no-install vitest run --coverage --coverage.reporter=text <test file>`.

## Ports — the mechanics

`e2e:one` and `verify:measure` route through `scripts/run-on-free-port.mjs`, which probes up from
the base port and exports `PORT` + `PLAYWRIGHT_BASE_URL`; Playwright tears down the server it
started. `playwright.config.ts` derives its base URL from `PORT`, so a hand run moved with `PORT=3100`
alone is consistent; `PLAYWRIGHT_BASE_URL`, when set, wins. The push gate's preflight takes `--kill-port` (SIGTERM, re-probe, refuse if it will not
die). `--kill-port` finds the holder of the port through `lsof`, so `lsof` must be installed (macOS ships it; Debian/Ubuntu: `apt-get install lsof`); when it cannot run, the preflight says so and names the install line instead of reading the port as free. Stray hunting by hand: `lsof -nP -iTCP:3000-3020 -sTCP:LISTEN`.

`npm run probe` takes its server's port the same way (`findFreePort`: `PORT` or 3000 for `--dev`, 3100 for a build, the next free one when something answers), spawns the server detached in its own process group and signals the whole group on every way out (return, error, SIGINT, SIGTERM, SIGHUP, process exit); it refuses a measurement once its own server has exited, because whatever answers on that port is then somebody else's. A probe killed outright (SIGKILL, a power cut) runs no handler, so it records its group in `.probe/server.json` and the next run stops what is left, but only when the recorded start time and command prove it is the same server (`scripts/server-group.mjs`). The preflight calls a port busy only when two looks 150 ms apart both find it busy: `run-on-free-port` binds every port it walks for a millisecond, and one look cannot tell that from a server. Tests that bind real sockets take their ports from `scripts/quiet-ports.mjs` (10000-19999, one hashed window per checkout, one lane per test file), never from `listen(0)`.

---

## Minimal check by task type

- **Docs only** — `npm run format:check`
- **Docs, rules, commands, brain, tier data** (`*.md`, `*.mdc`, `scripts/gate-tiers.json`) — `npm run docs:check` (the pre-commit hook runs it when such files are staged, and `verify` and `verify:scaffold` run it on every push; `--weekly`, the scheduled Docs workflow's flag, runs the same checks so a quarantine that expires while nobody pushes still turns it red; it also refuses a focused test, an unconditional way to switch a test off (`.skip`, `.fixme`, an expected failure such as `.fails` or `.failing`, a constant `.skipIf(true)`) without `quarantine until YYYY-MM-DD` + reason (the date at most 30 days out and red ON the date itself; `verify:iter` runs `docs:check` only when a docs-class file changed (`scripts/docs-trigger.mjs`), and a test file is not one, so the push is what flags a marker), a gate chain view in `scripts/gate-tiers.json` that differs from `package.json`, a gate command that lost a strict flag (the linters' `--max-warnings 0` and `--deny-warnings`, a test run that does not run once) or carries `--passWithNoTests` outside the iterate chain, a path that names an emptied folder, an ignored file or a line number, a file at the root included (cite the symbol), a `DECISIONS.md` entry without an index row, a row without an entry, or an entry over 30 lines, a hand-written retelling or composition of the chain (a line naming three or more of its stages, or two parts of one script), and an agent-memory import: an `@` pointer in `CLAUDE.md` or `AGENTS.md` that names a file, which Claude Code would load into every session; write it as a backticked path instead)
- **Proposing a new browser spec** — the suite is counted in invariants, not screens (`AGENTS.md` § The tier law), by the `test(` and `it(` calls in the spec files, so a second subject of an invariant that already has a case becomes a `test.step` or an extra assertion in that case, never a new `test(`; the ceiling is raised only with a measurement and a `DECISIONS.md` line. `npm run docs:check` prints the suite's measurement and reports it against the ceiling in `scripts/gate-tiers.json` § suites
- **TS/TSX / tests** — `npm run verify:iter`
- **i18n copy only** (VALUE edits in `messages/<locale>/*.json`, no key changes) — `npm run format:check`.
  A key add/rename is a TS/TSX-class change: the typed messages make `verify:iter` catch it.
- **Routing, i18n INFRA (`i18n/*.ts`, the locale set), `proxy.ts`, `next.config.ts`** —
  `npm run verify:iter`, and SAY SO in the hand-over: the built-app surface belongs to the push
  chain and CI, not to a hand-run.
- **A shared UI primitive, the chrome (`Header`/`Footer`), or `app/globals.css`** — content-bearing
  work has to be MEASURED against content it has not seen (jsdom has no layout), so this is the
  measure moment: `npm run verify:measure -- e2e/layout-geometry.spec.ts`, or `npm run smoke:dev` for
  the dev-only content-stress fixture.
- **A geometry invariant, a wrap guard, or anything about how text lays out** — measure with
  `CROSS_BROWSER=1 npm run smoke:dev`; the full-gate push, on every engine, is what gates it.
- **Added or bumped a dependency** — `npm run audit:gate` and `npm run lock:age` (the network checks, and cheap; the new version must be older than `min-release-age` or carry an allowance).

---

## Content variance

The rule: `AGENTS.md` § Architecture and contracts › Content and rendering. Why and what it found: `DECISIONS.md` § "Content
variance is measured in a browser". Which spec measures what, and where the shared predicates and the one
in-page measurement live: `MAP.md` § Layout invariants and content variance.

---

## Accessibility at runtime

`e2e/support/a11y.ts` runs axe-core on a page a spec has already loaded and fails on serious or critical
violations, with `target-size` switched on (it is off by default in axe-core). It is called from
`e2e/smoke.spec.ts` (`/en`), `e2e/example-form.spec.ts` (`/en/example-form`) and, for the not-found route,
`e2e/layout-geometry.spec.ts` (once, at the first width), after each spec's own readiness assertion, so it runs wherever those specs run (the push gate and a Dependabot pull request) and adds no `test()` of its own.
To check one change: `npm run e2e:one -- e2e/smoke.spec.ts`. A new public route gets the same one-line call in
the spec that loads it, never a new test; moderate and minor findings are not failures, and a finding is fixed in
the component rather than allow-listed. Why this shape: `DECISIONS.md` § "Runtime axe scan inside the existing page specs".

---

## Capturing results honestly

The checklist (exit code without a pipe, prove the gate can go red, name the condition under which a
green would have been red): `.cursor/rules/agent-pipeline.mdc` § 4.1a — one home.

---

## Brain sync

If you add or change a script, a CI step or a hook: the tier LAW is `AGENTS.md` Invariants #3 and
lives there alone; the MECHANICS are this file; `PROJECT_CONTEXT.md` and the `AGENTS.md` command list
carry only the command names. Update what the change actually touches — and never re-state the law in
a second file, which is how three descriptions of one gate were stale at the same time.

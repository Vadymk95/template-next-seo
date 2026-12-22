# template-next-seo - agent guide

A Next.js 16 App Router starter, SEO first: React 19, TypeScript 6, Tailwind v4, next-intl SSR under `[locale]`, Zod, Vitest and Playwright. Exact versions live in `package.json`. The installed Next ships its own docs in `node_modules/next/dist/docs/`: read the relevant guide before Next-specific code.

This file is the only rule file. `CLAUDE.md` points here. Code is ground truth: a line here that disagrees with the code is stale, so follow the code and fix the line in the same change. Name a path or a symbol, never a line number.

## Commands

The scripts of `package.json`. `npm run verify` is the one check: the pre-push hook and CI both run it.

```bash
npm run dev            # next dev --turbo, port 3000
npm run build          # next build --webpack
npm run start          # serve the last build with next start
npm run typecheck      # clears .next/types, next typegen, tsc --noEmit
npm run lint           # ESLint, zero warnings
npm run format:check   # Prettier, check only
npm run fix            # eslint --fix, then prettier --write
npm test               # vitest run
npm run test:watch     # vitest in watch mode
npm run test:coverage  # vitest run --coverage
npm run test:e2e       # Playwright, Chromium, 2 workers, against next start of the last build
npm run size           # first-load JS budget, needs a build first
npm run audit          # npm audit, production dependencies, high and critical
npm run hooks:check    # fails when git would skip the hooks
npm run prepare        # install the git hooks, once after cloning
npm run verify         # hooks:check, typecheck, lint, format:check, test, build, size, Chromium, test:e2e, audit
```

Lint one path with `npx --no-install eslint <path>`. Run a script from another folder with `npm --prefix <dir> run <script>`. `verify` sets `NEXT_PUBLIC_APP_URL` to `https://example.invalid` when it is unset, and builds with `GATE_TYPECHECKED=1`, which skips the build's second type pass because `typecheck` just ran.

Hooks: `pre-commit` runs lint-staged (autofix of staged files), `commit-msg` runs commitlint, `pre-push` runs `verify` and then gitleaks over the pushed commits when it is installed. CI (`.github/workflows/ci.yml`) has two jobs, `verify` and `secrets`, both required by `.github/ruleset.json`.

## Tree and import rules

```
app/              routes, layouts, route handlers (app/api), Server Actions (app/actions), sitemap, robots
app/[locale]/     the root layout and every document route
features/         one folder per feature: schema, UI and Server Action wiring, flat files
shared/ui/        button, input, Header, Footer and the shared components, one flat file each
shared/lib/       env, logger, CSP, rate limit, metadata builder, test setup
shared/           constants.ts holds values two files must agree on
i18n/             next-intl routing, request config, navigation
messages/         {locale}.json, the only message source
e2e/              Playwright specs, support/ for helpers
scripts/          hooks check, bundle budget check, setup
proxy.ts  next.config.ts  instrumentation-client.ts   (repo root)
```

Routes live in `app/`. There is no `pages` folder and none may be made: Next would turn its files into public addresses.

- A component or helper is one file and its test sits beside it. A folder appears when a feature gets a second product file. No `index.ts` that only re-exports.
- `@/` alias only, never `../../`, except in files `next.config.ts` imports (see Recorded failures).
- Layers: `app` imports `features` and `shared`, `features` imports `shared`, `shared` imports neither. ESLint fails each upward import.
- Every user-visible string goes through next-intl (`useTranslations`, `getTranslations`). Colours come from the tokens in `app/globals.css`, never a hex value. No magic strings or numbers: name them.
- Links and redirects for document routes come from `@/i18n/navigation`, not `next/link` or `next/navigation` (`notFound` stays there): the Next ones drop the locale prefix.
- Reuse first: search for an existing function, component or constant before making one, and match the file beside it.
- Components have explicit props and an explicit return type; callback props use property style. ESLint enforces both.
- The locale set stays `['en']` until the caller asks for more.

## Product before scaffolding

- Order: one user path deployed, path tests (typed, saved, the same value shown), unit tests of rules (money, dates, access, statuses), polish. No test of wording, look or markup.
- A gate, script, CI job or command needs two real failures of its class and no ready-made tool.
- Danger zones (the recorded failures below) and a new architecture first get a `PLAN.md` (2-7 slices under about 400 changed lines) in `.cursor/<feature-slug>/`, approved by review of the pull request that adds it. Other work opens its pull request with its acceptance criteria.

## What gets a test first

Write the failing test before the code for a rule that moves money, dates, access or a status, for a save or submit path, for a server route or Server Action, and for a parser of a server answer. Nothing else needs a test by default: not wording, look, markup or width. One home per rule: the lowest level that can see it fail.

- One test, then its implementation, then repeat; never all tests and then all code. Test behaviour through the public interface, so tests survive refactors.
- A fix whose only residual is a lint finding has no behaviour to assert: the red is the lint run on the unfixed copy (the rule name in the output). For any other fix the regression test is written first and must fail without the fix.
- Edge cases: the one or two this change can break, out of error, empty, boundary, async transition and network failure; never the whole list.
- A flake is fixed by waiting for the state it means (`findBy*`, `waitFor`), never by a sleep, a retry, a raised timeout or a quarantine.
- Mocks reset before every test (`mockReset` in `vitest.config.ts`): set a return value inside the test or a `beforeEach`, never once at module level.

## When a new file is made

Pure computation that decides money, dates, access or a status is a utility with its own test. Everything else stays in the file that uses it until a second user appears. ESLint caps complexity, nesting, parameters and file length (`eslint.config.js`); a hit means split the function. A Server Component is the default; add `'use client'` only at the boundary that needs hooks or browser APIs.

## When documents change

- This file changes when a folder or a command changes, and when a failure repeats (see Recorded failures).
- `.cursor/brain/DECISIONS.md` gets an entry only when the next reader would otherwise undo the choice: at most 30 lines, with a link to the evidence. A superseded entry is deleted, not archived.
- The usual case is no document change.
- Add a rule here when an agent or a person makes the same mistake twice: one line tied to the failure. Keep this file at 170 lines or fewer.

## Samples to copy

- A form: `features/example-form/` and the Server Action in `app/actions/`. The action validates its input and parses its own output with Zod; the form sends its `locale`, keeps what was typed when the action refuses and shows the server's message, and shows the saved value after a save. Types come from the schema with `z.infer`, never written twice.
- A page: copy a page under `app/[locale]/`. It narrows the param with `requireLocale()`, builds its metadata with `buildPageMetadata` (a `meta.<page>` block in `messages/en.json`) and has its own `opengraph-image.tsx` beside it.
- Production logs go through `shared/lib/logger`, never `console.*` (ESLint `no-console`).

## Recorded failures of this stack

- **`build` is `next build --webpack`.** The custom `splitChunks` in `next.config.ts` is ignored by Turbopack, and `dev` runs Turbopack: a green dev server does not prove the build.
- **An enforced vendor `splitChunks` group needs `type: JAVASCRIPT_MODULES`.** Without it the group takes next/font's stylesheet and the page ships `<script src="x.css">`, which `nosniff` refuses. `next.config.test.ts` and the console check in `e2e/smoke.spec.ts` guard it.
- **`app/[locale]/layout.tsx` is the root layout.** The locale reaches `i18n/request.ts` through `next/root-params`. A layout file directly under `app/` becomes the root layout instead and the locale stops resolving. Every `[locale]` page and layout narrows the param with `requireLocale()` from `@/i18n/request-locale`.
- **A Server Action, a route handler and a metadata image cannot read `next/root-params`** (Next throws). Pass the locale and call `getTranslations({ locale })`; the action validates it with `hasLocale` because it is client input.
- **The catch-all page under `app/[locale]/` stays.** Without it an unknown path gets Next's built-in 404 document with no `lang`, and axe fails. It calls `notFound()`, so the 404 renders inside the layout.
- **`title.template` does not apply to its own segment** ([docs](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)). A page at the locale root states its whole title (`title.absolute` in `buildPageMetadata`). A page's `openGraph` replaces the layout's whole object, so each page states its own and has its own `opengraph-image.tsx`; `shared/lib/pageMetadata.test.ts` fails without one.
- **`proxy.ts` order is fixed: rate limit first, next-intl last.** A branch before the limiter, a dropped matcher entry or a reorder silently drops throttling, CSP or locale redirects. The limiter gates `/api` and Server Action POSTs (a `next-action` header or a form content type); the matcher is the only guarantee a route is throttled. Treat any edit there as a security review.
- **Two CSPs.** Document routes are prerendered and cached, so they cannot carry a per-request nonce: their policy in `next.config.ts` (built in `shared/lib/cspHeader.ts`) allows `'unsafe-inline'` scripts. The nonce policy with `strict-dynamic` from `proxy.ts` covers `/api` only. A nonce on document routes was tried: the HTML carried none and hydration broke.
- **No `unsafe-eval`, so zod runs jitless.** `instrumentation-client.ts` sets it before hydration; `e2e/example-form.spec.ts` fails on a blocked `eval`. Never add `'unsafe-eval'`.
- **`NEXT_PUBLIC_APP_URL` is required in production and must not be localhost.** `shared/lib/env.ts` rejects both, because the value is inlined into metadata, the sitemap and hreflang and ships to crawlers. The build placeholder is `https://example.invalid`.
- **Everything `next.config.ts` imports uses relative paths:** Next loads the config before any `@/` alias exists, and the build fails with `Cannot find module`.
- **`next dev` writes into this file** unless `agentRules` and `agentUpgrade` are off in `next.config.ts`; `next.config.test.ts` guards it.
- **Tailwind scans an allowlist.** `@source` lines in `app/globals.css` name what is scanned, so a class in a folder nobody listed ships no CSS, silently. A new top-level folder with class names needs its own line; `app/globals.test.ts` pins them. Use `tw-animate-css`, never `tailwindcss-animate`, and `outline-hidden`, never `outline-none` (only the first draws an outline under `forced-colors: active`).
- **`compiler.removeConsole` strips every console method not in its `exclude`.** The logger writes each level through its own method and `shared/lib/logger.test.ts` fails when the list misses one; a `console.log` in production code logs nothing.
- **Route types.** Run `npm run typecheck` once before the first lint: ESLint reads the types `next typegen` writes. A deleted route can leave a stale file in `.next/types`; `typecheck` clears both type folders first, so do not remove that `rm -rf`.
- **The in-memory rate limit is per instance.** Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for a shared limit, and `RATE_LIMIT_TRUST_PROXY` to match the host (`.env.example`), or one client address is trusted wrongly.
- **`<html>` is always `dark`** (no theme toggle), so the `:root` tokens never render, but they still ship and `e2e/example-form.spec.ts` scans both sets. Check a new colour against both.
- **Install scripts are off** (`.npmrc` `ignore-scripts=true`), so husky does not install itself: `npm run prepare` once after cloning, or a push runs no gate. `hooks:check` fails loudly when they are missing. `min-release-age=3` is a dependency cooldown in days.
- **Advisories close with capped override floors** in `package.json` `overrides`: `">=fixed <next-major"`. An uncapped floor ages into the next vulnerable range. Read the advisory's fixed range yourself: `npm audit` proposed a major downgrade of a lint plugin for one a transitive override closed.

## Held packages

Each `ignore` in `.github/dependabot.yml` is a hold. Lift it, and delete the ignore, in the same commit that its reason goes away; a stale hold withholds security patches.

- `typescript` stays `<6.1`: `typescript-eslint` peers `<6.1.0`, and a newer one fails `npm install` and `npm ci` with ERESOLVE.
- `eslint` and `@eslint/js` stay `<11`: three plugins still peer ESLint 9, bridged by the `$eslint` entries in `overrides`. Keep them, never `--legacy-peer-deps`. `settings.react.version` stays a literal, never `'detect'` (it throws under ESLint 10).
- `@types/node` stays `<25`, matching `engines.node`.

## Bans for agents

- **One task = one commit,** Conventional Commits, subject ≤ 96 chars, no `Co-authored-by`, never `--no-verify`. Never push to `master` or force-push a shared branch: branch, gate, PR.
- **Zero warnings, no silencing.** `eslint --max-warnings 0`: never downgrade, silence or `eslint-disable` a rule to go green; raise it with the caller. Guards: `eslint-comments` (a reason on every suppression), `ban-ts-comment`, `strictTypeChecked`. The complexity thresholds in `eslint.config.js` sit above the measured ceiling: a hit means new drift, so split the function; raising a number needs a fresh measurement and a `DECISIONS.md` entry.
- **Security surface is frozen** unless the task is explicitly security work: CSP directives in `next.config.ts`, the nonce pipeline in `proxy.ts`, the rate-limit matcher, COOP/CORP. `.claude/settings.json` asks before any edit of `next.config.ts` or `proxy.ts`.
- An agent never runs the `--min-release-age=0` install; the operator runs the bypass install.
- **What an agent may not do:** read .env files but the example, force push (a `+branch` refspec too), `--no-verify` or `-n` on a commit, `--no-verify` on a push, `git reset --hard`, `git clean -f`, edit the file that holds the agent-side limits, or edit a gate file without asking first. A deny rule is no security boundary (`sh -c`, a full binary path, `grep -r` walk past it), the required check on the default branch is.
- **Out of scope (ask before touching):** locales or `routing.defaultLocale`; CSP, the nonce pipeline, the rate-limit matcher, COOP/CORP; `engines.node` or `.npmrc` hardening flags; analytics or telemetry vendors, or `app/api/vitals` beyond logging; the default bundler (webpack ↔ Turbopack); weakening the gate, a lint severity or a coverage threshold to get green. When unsure, state the intent and wait: "I don't know" beats guessing.
- Gate files: the `package.json` scripts and `overrides`, `.husky/`, `.github/workflows/`, `.github/ruleset.json`, `.npmrc`, and the ESLint, Vitest, Playwright, TypeScript and commitlint configs.

## Changes reach the default branch through a pull request

Branch, push the branch (the push runs `verify`), open a pull request, merge when CI is green. **A fork inherits files, not settings:** rulesets, Actions and secret scanning are switched on in the repository's own settings (`README.md`). Commit format: `type(scope): description`, at most 96 characters. Types: `feat` `fix` `chore` `docs` `style` `refactor` `perf` `test` `revert` `build` `ci`. End non-trivial work with `Confidence: HIGH | MEDIUM | LOW - reason`.

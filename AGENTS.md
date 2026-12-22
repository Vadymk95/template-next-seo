# template-next-seo - agent guide

A Next.js 16 App Router starter, SEO first: React 19, TypeScript 6, Tailwind v4, next-intl SSR under `[locale]`, Zod, Vitest and Playwright. Exact versions live in `package.json`. The installed Next ships its own docs in `node_modules/next/dist/docs/`: read the relevant guide before Next-specific code.

This file is the only rule file. `CLAUDE.md` points here. Code is ground truth: a line here that disagrees with the code is stale, so follow the code and fix the line in the same change. Name a path or a symbol, never a line number.

## Commands

The scripts are in `package.json`. The ones whose behaviour is not plain from the name:

```bash
npm run verify       # the one check: the pre-push hook and CI both run it; no audit in it
npm run typecheck    # clears .next/types, next typegen, tsc --noEmit
npm run test:e2e     # Playwright, Chromium, 2 workers, against next start of the last build
npm run size         # first-load JS budget, needs a build first
npm run audit        # npm audit; CI runs it as its own step, the push hook over the packages that ship
npm run hooks:check  # fails when git would skip the hooks
npm run prepare      # install the git hooks, once after cloning
```

Lint one path with `npx --no-install eslint <path>`. Run a script from another folder with `npm --prefix <dir> run <script>`. `verify` sets `NEXT_PUBLIC_APP_URL` to `https://example.invalid` when it is unset.

Hooks: `pre-commit` runs lint-staged (autofix of staged files), `commit-msg` runs commitlint, `pre-push` runs `verify` and then gitleaks over the pushed commits when it is installed. CI (`.github/workflows/ci.yml`) has two jobs, `verify` and `secrets`, both required by `.github/ruleset.json`.

## Layout and import rules

`app/` (routes under `app/[locale]/`, handlers, Server Actions) imports `features/` and `shared/` (`ui/`, `lib/`); `features/` imports `shared/`; `shared/` imports neither; ESLint fails each upward import. `i18n/`, `messages/`, `e2e/`, `scripts/` and the root `proxy.ts`, `next.config.ts`, `instrumentation-client.ts` sit beside them.

Routes live in `app/`. There is no `pages` folder and none may be made: Next would turn its files into public addresses.

- A component or helper is one file and its test sits beside it. A folder appears when a feature gets a second product file. No `index.ts` that only re-exports.
- `@/` alias only, never `../../`, except in files `next.config.ts` imports (see Recorded failures).
- Every user-visible string goes through next-intl (`useTranslations`, `getTranslations`). Colours come from the tokens in `app/globals.css`, never a hex value. No magic strings or numbers: name them.
- Links and redirects for document routes come from `@/i18n/navigation`, not `next/link` or `next/navigation` (`notFound` stays there): the Next ones drop the locale prefix. A public address is built there too (`getPathname`): the default language has no prefix.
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

- **`app/[locale]/layout.tsx` is the root layout.** The locale reaches `i18n/request.ts` through `next/root-params`. A layout file directly under `app/` becomes the root layout instead and the locale stops resolving. Every `[locale]` page and layout narrows the param with `requireLocale()` from `@/i18n/request-locale`.
- **A Server Action, a route handler and a metadata image cannot read `next/root-params`** (Next throws). Pass the locale and call `getTranslations({ locale })`; the action validates it with `hasLocale` because it is client input.
- **An unknown address is answered by `app/global-not-found.tsx`** (`experimental.globalNotFound` in `next.config.ts`): a full document in the first HTML, in the default language, drawn by the same `RootDocument` as the layout. Do not bring back a catch-all page that calls `notFound()`: the server cannot draw an error boundary, so the first HTML is Next's bare shell. A `notFound()` thrown from a page that exists still answers that bare shell (`app/[locale]/not-found.tsx` draws it in the browser).
- **`title.template` does not apply to its own segment** ([docs](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)). A page at the locale root states its whole title (`title.absolute` in `buildPageMetadata`). A page's `openGraph` replaces the layout's whole object, so each page states its own and has its own `opengraph-image.tsx`; `shared/lib/pageMetadata.test.ts` fails without one.
- **`proxy.ts` order is fixed: rate limit first, next-intl last.** A branch before the limiter, a dropped matcher entry or a reorder silently drops throttling or locale redirects. The limiter gates `/api` and Server Action POSTs (a `next-action` header or a form content type); the matcher is the only guarantee a route is throttled. Treat any edit there as a security review.
- **The rate limit keys on `TRUSTED_IP_HEADER` only.** The named header is one the host overwrites (`x-vercel-forwarded-for` by itself on Vercel); `x-forwarded-for` and the User-Agent are written by the client. No such header means no key and no limit. Why: `DECISIONS.md`.
- **One CSP, in `next.config.ts` (built in `shared/lib/cspHeader.ts`), on every response.** Document routes are prerendered, so it allows `'unsafe-inline'` scripts; a nonce on them broke hydration. A test pins the exact production string.
- **No `unsafe-eval`, so zod runs jitless** (`instrumentation-client.ts`; `e2e/example-form.spec.ts` fails on a blocked `eval`). Never add `'unsafe-eval'`. Why: `DECISIONS.md`.
- **`NEXT_PUBLIC_APP_URL` is required in production and must not be localhost.** `shared/lib/env.ts` rejects both, because the value is inlined into the metadata and the sitemap and ships to crawlers. The build placeholder is `https://example.invalid`.
- **Everything `next.config.ts` imports uses relative paths:** Next loads the config before any `@/` alias exists, and the build fails with `Cannot find module`.
- **`next dev` writes into this file** unless `agentRules` and `agentUpgrade` are off in `next.config.ts`; `next.config.test.ts` guards it.
- **Tailwind scans an allowlist.** `@source` lines in `app/globals.css` name what is scanned, so a class in a folder nobody listed ships no CSS, silently. A new top-level folder with class names needs its own line; `app/globals.test.ts` pins them. Use `tw-animate-css`, never `tailwindcss-animate`, and `outline-hidden`, never `outline-none` (only the first draws an outline under `forced-colors: active`).
- **`compiler.removeConsole` strips every console method not in its `exclude`.** The logger writes each level through its own method and `shared/lib/logger.test.ts` fails when the list misses one; a `console.log` in production code logs nothing.
- **Route types.** Run `npm run typecheck` once before the first lint: ESLint reads the types `next typegen` writes. A deleted route can leave a stale file in `.next/types`; `typecheck` clears both type folders first, so do not remove that `rm -rf`.
- **The in-memory rate limit is per instance.** Several instances need the platform's rate-limit rule or a shared store (`README.md`).
- **`<html>` is always `dark`** (no theme toggle), so the `:root` tokens never render, but they still ship and `e2e/example-form.spec.ts` scans both sets. Check a new colour against both.
- **Install scripts are off** (`.npmrc` `ignore-scripts=true`), so husky does not install itself: `npm run prepare` once after cloning, or a push runs no gate. `hooks:check` fails loudly when they are missing. `min-release-age=3` is a dependency cooldown in days.
- **Advisories**: refresh the lock inside the declared range first (`npm update <package>`). An override only when no fixed version fits the range of the package that asks for it, and then keyed to that package (`"parent": { "child": ">=fixed <next-major" }`), never a floor for the whole tree: a global `brace-expansion` floor broke every brace glob of `minimatch@3`.

## Held packages

Each `ignore` in `.github/dependabot.yml` is a hold: `typescript` `<6.1`, `eslint` `<11`, `@types/node` `<25`. Never `--legacy-peer-deps`; `settings.react.version` stays a literal, never `'detect'` (it throws under ESLint 10). Lift a hold, and delete its `ignore`, in the commit that its reason goes away. The reasons and the way back are in `.cursor/brain/DECISIONS.md`.

## Bans for agents

- **One task = one commit,** Conventional Commits, subject ≤ 96 chars, never `--no-verify`. Never push to `master` or force-push a shared branch: branch, gate, PR.
- **Zero warnings, no silencing.** `eslint --max-warnings 0`: never downgrade, silence or `eslint-disable` a rule to go green; raise it with the caller. Guards: `eslint-comments` (a reason on every suppression), `ban-ts-comment`, `strictTypeChecked`. The size limits in `eslint.config.js` (`complexity` 10, nesting 3, 4 parameters, 500 lines a file): a hit means split the function; raising a number needs a fresh measurement and a `DECISIONS.md` entry.
- **Security surface is frozen** unless the task is explicitly security work: CSP directives in `shared/lib/cspHeader.ts` and the headers in `next.config.ts`, the rate limit in `proxy.ts` and its matcher, COOP/CORP. `.claude/settings.json` asks before any edit of `next.config.ts` or `proxy.ts`.
- An agent never runs the `--min-release-age=0` install; the operator runs the bypass install.
- **What an agent may not do:** read .env files but the example, force push (`git push --force`, `git -C <dir> push --force` and a `+branch` refspec too), `--no-verify` or `-n` on a commit, `--no-verify` on a push, `git reset --hard`, `git clean -f`, edit the file that holds the agent-side limits, or edit a gate file without asking first. A deny rule is no security boundary (`sh -c`, a full binary path, `grep -r` walk past it), the required check on the default branch is. Here the owner role can bypass the ruleset with a direct push: don't.
- **Out of scope (ask before touching):** locales or `routing.defaultLocale`; CSP, the rate-limit matcher, COOP/CORP; `engines.node` or `.npmrc` hardening flags; analytics or telemetry vendors; weakening the gate or a lint severity to get green. When unsure, state the intent and wait: "I don't know" beats guessing.
- Gate files: the `package.json` scripts and `overrides`, `.husky/`, `.github/workflows/`, `.github/ruleset.json`, `.npmrc`, and the ESLint, Vitest, Playwright, TypeScript and commitlint configs.

## Changes reach the default branch through a pull request

Branch, push the branch (the push runs `verify`), open a pull request, merge when CI is green. **A fork inherits files, not settings:** rulesets, Actions and secret scanning are switched on in the repository's own settings (`README.md`). Commit format: `type(scope): description`, at most 96 characters. Types: `feat` `fix` `chore` `docs` `style` `refactor` `perf` `test` `revert` `build` `ci`.

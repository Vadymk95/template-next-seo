# Decisions

Only decisions that are true today, and only where the next reader would otherwise undo the choice. The rule for each is in `AGENTS.md`; this file holds the reason and the way back. An entry that stops being true is edited or deleted. History is in `git log -p -- .cursor/brain/DECISIONS.md`; what was removed is under the tag `before-diet`.

## Content Security Policy: `'unsafe-inline'` on document routes, a nonce on `/api`

Next 16 emits inline `self.__next_f.push(...)` scripts into prerendered HTML at build time. A nonce needs a request: "To use a nonce, your page must be dynamically rendered" ([CSP guide](https://nextjs.org/docs/app/guides/content-security-policy)). A hash list is impractical because the payload differs per page.

- Document routes get `script-src 'self' 'unsafe-inline'` from `next.config.ts` `headers()` (`buildStaticContentSecurityPolicy`), with HSTS in production, frame options, COOP/CORP, Permissions-Policy and `Reporting-Endpoints` pointing at the CSP report route. The rest of the policy bounds them: `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `connect-src 'self'`, `form-action 'self'`.
- `/api` gets `script-src 'strict-dynamic' 'nonce-<random>'` from `proxy.ts` (`buildContentSecurityPolicy`).
- Rejected: a nonce on document routes. Tried through the next-intl middleware: the production HTML had 0 `<script nonce>` attributes, all 8 inline scripts were blocked and hydration broke.
- Cost: `'unsafe-inline'` weakens document routes. Prerendered HTML carries no user input in inline scripts by design; a feature that puts user content into a document route must escape strictly or move that route to dynamic rendering with the nonce policy. Guards: `proxy.test.ts`, `next.config.test.ts`.

## No `unsafe-eval`, so zod runs jitless

Zod 4 checks for JIT support with `new Function`, which a CSP without `unsafe-eval` reports as a violation while unit tests stay green. `instrumentation-client.ts` sets `jitless` on zod's shared config before hydration, without importing zod (an import would grow the shared chunk). Cost: zod parses without its compiled fast path, which these schemas are too small to feel. Allowing `unsafe-eval` instead widens the policy for every script, so it was rejected. Guard: `e2e/example-form.spec.ts` fails on a blocked `eval`.

## The locale layout is the root layout

`app/[locale]/layout.tsx` is the root layout and `i18n/request.ts` reads `locale` from `next/root-params`, because next-intl deprecated `requestLocale` and `setRequestLocale` in favour of it. A layout file directly under `app/` would take over as root and break that. Consequences: `<html lang>` follows the locale; `title.template` does not reach the page of its own segment, so the home title is stated in full; an unmatched path needs the catch-all page to get a localized 404; a Server Action, a route handler and a metadata image pass the locale themselves. Guards: `i18n/request.test.ts`, `app/[locale]/layout.test.tsx`, `shared/lib/pageMetadata.test.ts`.

## Each page states its own social preview, with its own image file

Next merges the metadata of segments shallowly, so a page's `openGraph` replaces all `openGraph` fields of the layout ([generateMetadata, Merging](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)). Pages that set only a title shared the home page's `og:url` and had no `og:image`. `buildPageMetadata` returns the full metadata of one page, and the `opengraph-image` file convention attaches an image to the segment that holds it, so each page has a one-line re-export of the site card beside it. A new page adds a `meta.<page>` block, the helper call and the image file. Guards: `shared/lib/pageMetadata.test.ts`, the social-preview checks in `e2e/smoke.spec.ts`.

## The build is webpack, and the gate's build skips its own type pass

`next build --webpack`, because the custom `splitChunks` is ignored by Turbopack. `typecheck` has just type-checked the tree, so `verify` builds with `GATE_TYPECHECKED=1` and `next.config.ts` sets `typescript.ignoreBuildErrors` only then. A plain `npm run build` has no type check before it and keeps its own. A step that edits sources between `typecheck` and the build would break the premise: put it before. Guard: `next.config.test.ts`.

## First-load JS budget

`npm run size` fails when the brotli size of the shared first-load JS, or of the heaviest public route, passes a limit in `scripts/bundle-budget.json` (134 KB and 203 KB). Next 16 prints no table, so it reads the manifests of the build: shared is the JS in `.next/build-manifest.json` `rootMainFiles`; a route is shared plus its own chunks from `clientModules[*].chunks` of its client-reference manifest (`entryJSFiles` is empty under `--webpack`). Brotli default quality, 1 KB = 1024 bytes. Public routes come from `.next/app-path-routes-manifest.json` minus `excludeRoutes`, so a route added later is inside the budget until someone excludes it on purpose. It fails closed on a missing manifest or chunk, no public route or a malformed budget. Baseline when set: shared 121.18 KB, heaviest route 184.43 KB, each limit the measurement plus at most 10%, rounded up. Move a limit once, on a new measurement, with the number and the cause in the commit message, never to turn a red run green. Not covered: CSS, images, fonts, lazily loaded chunks.

## Browser tests: Chromium, against the production server

`npm run test:e2e` always runs `next start` of the last build and Chromium, with 2 workers. The CSP guard and the axe scan only see a real browser: on a planted CSP or accessibility fault the typecheck, ESLint, build and every unit test stayed green and only Playwright went red. Firefox and WebKit are dropped; measure a rendering difference by hand when a project cares. `next dev` sends a different CSP, so the specs never use it.

- **Playwright `maxFailures: 10`**: in a product forked from this template 22 of 60 pushes went red and a red push ran up to 21 minutes against about 5 for a green one, because every failing test waited out its own timeout. 10 beat 5 on one measured break (21 s against 15 s). The cap can stop short of tests it never reached; the next push runs them all.

## CI: two jobs, no condition

`verify` runs the same `npm run verify` the pre-push hook runs, plus a full `npm audit`; `secrets` runs gitleaks over the whole history. Neither has an `if`: a skipped job reports success, so a condition on a required check is a hole. Nothing runs on a push to the default branch. Dependabot is monthly with one grouped pull request for minor and patch updates (two groups both rewrite `package-lock.json`, so the second conflicted after the first merged) and a 7-day cooldown (14 for a major). A person merges every one.

## Held versions: how to lift each

- `typescript` `<6.1`: lift when `typescript-eslint` peers admit the next version.
- `eslint` and `@eslint/js` `<11`: lift when `eslint-plugin-react` and `eslint-plugin-jsx-a11y` peer ESLint 11 without the `$eslint` overrides. A blanket `--legacy-peer-deps` is no posture for a repository with a hardened `.npmrc`.
- `@types/node` `<25` follows `engines.node`.

## External data is parsed at the boundary with Zod

Route-handler input and output, Server Action input (a `formData` schema) and output (a result schema) are parsed with Zod, because a Server Action returns an unchecked shape to the client and `request.json()` is `unknown`. `app/actions/example-form.ts` is the reference. Cost: about 50-200 microseconds per parse and schemas that duplicate back-end types, which is fine for a small team. Not for trusted same-process calls or a throwaway prototype.

## The logger writes each level through its own console method

`compiler.removeConsole` strips every method not in `exclude`. The logger once wrote every level through `console.log`, so a production deployment logged nothing. `info`, `warn` and `error` use their own methods and `exclude` lists those three; `debug` prints only in development. `shared/lib/logger.test.ts` fails if production would strip a method the logger uses.

## The Web Vitals sink logs a validated allowlist

The beacon is a whole `Metric` posted by any client. The route logs `name`, `value`, `delta`, `rating`, `navigationType` and `page` (the path of `navigationURL`, without query, hash, credentials or origin, only for `http:` and `https:`), each checked against the sets `Metric` declares. Other keys are dropped and a bad body logs `{ invalid: true }`. A fork whose paths hold an identifier must template the path or drop `page`. Guard: `app/api/vitals/route.test.ts`.

## Complexity limits sit above the measured ceiling

The ESLint limits on complexity, depth, parameters and file length gate production code only; tests are exempt because a `describe` block is one function to these rules. Set above what the code measured, they are clean on day one and fire on drift. When one fires, split the function; raising a number needs a fresh measurement in the commit message and a line here.

# MAP — template-next-seo

## App Router

A new page, route handler or Server Action inside this structure adds no row here: the code is the registry
(the `page.tsx` files and the `route.ts` handlers under `app/`, the Server Actions in `app/actions/`). This
table changes when the structure does: a root layout, the middleware in `proxy.ts`, the i18n wiring, a provider.

| Route / file                    | Notes                                                              |
| ------------------------------- | ------------------------------------------------------------------ |
| `app/[locale]/layout.tsx`       | Root layout (no layout file sits directly under `app/`): `<html lang>`, fonts (self-hosted by `next/font`, so no connection hints), `WebVitalsReporter`, `Providers`, `generateStaticParams` from `routing.locales`, `getMessages` → `NextIntlClientProvider` wraps `Header` / `main` / `Footer`; `generateMetadata` sets `metadataBase`, `title.default` + `title.template` (cascades to the pages below the locale root) and the locale `description` / `openGraph` / `twitter` |
| `app/dev/ui/layout.tsx`         | Second root layout, for the dev playground: `<html lang="en">`, the font, the dark theme; `notFound()` in production |
| `app/[locale]/page.tsx`         | Home (SEO-oriented); `generateMetadata` calls `buildPageMetadata` (title, description, canonical, `alternates.languages`, `openGraph`, `twitter`) |
| `app/[locale]/StartPage.tsx`    | The start page, a server component: what is inside, how work flows, the agent commands, where to read, first steps — the seed a fork replaces with its first real route |
| `app/[locale]/opengraph-image.tsx` | Social preview card (`ImageResponse`, 1200x630 PNG): site name and description; template placeholder, restyled on fork |
| `app/WebVitalsReporter.tsx`     | Client Web Vitals → `POST /api/vitals`                            |
| `app/[locale]/not-found.tsx`    | Locale-scoped 404                                                  |
| `app/[locale]/[...rest]/page.tsx` | Catch-all for an unmatched path below the locale: `notFound()`, so the 404 renders inside the layout |
| `app/[locale]/error.tsx`        | Locale error boundary                                              |
| `app/global-error.tsx`          | Root catastrophic error UI                                         |
| `proxy.ts` (repo root)          | Composed middleware: API/Server Action rate limit (in-memory or Upstash), prod `/dev` 404, nonce CSP for `/api` + `/dev`, next-intl middleware for document routes; matcher includes API/dev plus broad non-asset document paths |
| `app/sitemap.ts`                | Dynamic sitemap                                                    |
| `app/robots.ts`                 | robots.txt                                                         |
| `app/providers.tsx`             | Client providers (analytics init on load / requestIdleCallback; i18n moved to `NextIntlClientProvider` in `[locale]/layout`) |
| `app/[locale]/example-form/`    | Example feature page + client shell; `generateMetadata` calls `buildPageMetadata`; `opengraph-image.tsx` re-exports the site card (a page's own `openGraph` hides the layout's image) |
| `i18n/routing.ts`               | `defineRouting({ locales: ['en'], defaultLocale: 'en' })` — single source for locales |
| `i18n/request.ts`               | `getRequestConfig` — takes the locale a caller passes, else reads it from `next/root-params`; validates it, loads `messages/<locale>.json` |
| `i18n/navigation.ts`            | `createNavigation(routing)` — `Link`, `redirect`, `usePathname`, `useRouter` bound to locales |
| `i18n/request-locale.ts`        | `requireLocale()` — narrows the route param to `Locale` (throws notFound on unknown); every `[locale]` page/layout entry calls it |
| `messages/en.json`              | Server + client translations (replaces `public/locales/en/*.json`) |
| `app/dev/ui/`                   | Dev UI playground                                                  |
| `app/api/health/route.ts`       | Health check                                                       |
| `app/api/example-form/route.ts` | JSON sample API (non-browser clients; forms use Server Action)      |
| `app/api/csp-report/route.ts`   | CSP `report-to` ingest (POST)                                     |
| `app/api/vitals/route.ts`       | Web Vitals sink, posted by `fetch` with `keepalive`: logs a validated allowlist and the page as a path without its query (POST → 204) |
| `app/actions/example-form.ts`   | Server Action example                                              |
| `next.config.ts` (repo root)    | Static CSP + security headers on `/:path*`, experimental knobs, webpack vendor `splitChunks`, tracing/Turbopack root |
| `instrumentation-client.ts` (repo root) | Client entry Next runs before hydration: sets zod's `jitless` on its shared global config (no zod import, which would grow the shared chunk), so the CSP without `unsafe-eval` sees no blocked `new Function` probe; `e2e/example-form.spec.ts` guards it |

## Shared

- **`shared/lib/`**: `env` (public Zod), `logger`, `cspHeader` (static + nonce builders), `middlewareRequest`, `rateLimit` (Node `server-only`; see `DECISIONS`), `rateLimitCore` (Edge/tests), optional `upstashRateLimit`, `requireSameOrigin` (Origin check for mutating API routes), `pageMetadata` (`buildPageMetadata`: one page's full `Metadata`; see `DECISIONS` "Each page states its own social preview"), `api/safeFetch` (Zod boundary fetch; see `DECISIONS` "External data is parsed at the boundary with Zod"), `utils`, `utils-store/createSelectors`, `test-utils`. (i18n helpers live under `i18n/` at repo root; the former i18n folder under `shared/lib/` and the `web-vitals` wrapper were removed — Web Vitals go through `next/web-vitals` in `app/WebVitalsReporter.tsx`.)
- **`shared/ui/`**: Button, Input, layout chrome, ErrorBoundary, `WithSuspense`.
- **`shared/constants/`**: cross-cutting definitions.

## Features / entities

- **`features/example-form/`**: UI + model (Zod schema, types); consumed by `app/[locale]/example-form`.
- **`entities/`**: FSD slot for domain slices; directory is intentionally absent in baseline and is created when first real domain entity appears. Tailwind reads only the folders `app/globals.css` names with `@source`, so the first markup under `entities/` needs `@source '../entities';` there, then one `APP_SOURCES` fixture under `entities/` in `app/globals.test.ts` (the test fails until both exist). The test finds a new folder by its markup files only: classes held only in a `.ts` or `.js` file of a new folder need the `@source` line by hand.
- **Absent in the baseline on purpose:** `hooks/` (keep slice-local hooks under `features/*` / `entities/*`, or create it with the first shared hook) and any `loading.tsx` (add one per segment when a route gains slow data fetching).

## Data flow (high level)

1. **Server**: RSC pages fetch or render static content; Server Actions / Route Handlers under `app/api`, `app/actions`.
2. **Client**: `'use client'` islands; add TanStack Query only if the app introduces it (not in default `package.json`; the recipe is `.cursor/brain/EXTENSIONS.md` Phase 1d).
3. **i18n**: next-intl SSR — `proxy.ts` composes next-intl middleware for document routes (locale redirect / rewrite), `i18n/request.ts` reads the locale from `next/root-params` (the `[locale]` layout is the root layout) and the layout calls `getMessages`, server uses `getTranslations` (a Server Action or metadata image passes `{ locale }`), client islands use `useTranslations` inside `NextIntlClientProvider`. Single source: `messages/<locale>.json`.
4. **Web Vitals**: Build-time attribution hints (`next.config` experimental) plus runtime ingestion by `fetch` with `keepalive` at `/api/vitals` from the root reporter; the route logs the page as a path, never the query.
5. **Beyond the baseline**: a real backend, auth, error monitoring, analytics, a second locale, remote images and the deploy are not wired here; `.cursor/brain/EXTENSIONS.md` holds one recipe per integration and says where each plugs into the files above.

## Bundling (webpack production)

`next build --webpack` applies named client **`splitChunks`** groups (React, Next, Zustand, UI stack, next-intl `i18nVendor`, form stack, plus a shared **`common`** group) for predictable vendor boundaries.

## Layout invariants and content variance

| Path | Role |
| --- | --- |
| `e2e/support/geometry.ts` | Pure layout-invariant predicates (overflow, touch target, narrow wrapped label) + the control/field selectors. No Playwright import, so it is unit-testable and shared by two specs. |
| `e2e/support/measure.ts` | The in-page measurement, one definition shared by both geometry specs. Serialised into the page by Playwright, so it references nothing from module scope. |
| `e2e/support/control-targets.ts` | The two kit sizes accepted below the 44px touch floor, each with a reason and an exit condition. A ratchet, not an amnesty. |
| `e2e/support/cross-browser.ts` | Which specs run on every engine, and the `CROSS_BROWSER` switch. |
| `e2e/support/a11y.ts` | `expectNoSevereA11yViolations(page)`: an axe-core scan of the page as it is, failing on serious or critical violations with `target-size` on. Called from `e2e/smoke.spec.ts` (`/en`), `e2e/example-form.spec.ts` (`/en/example-form`) and `e2e/layout-geometry.spec.ts` (the not-found route, once, at the first width) after their readiness assertion; adds no `test()`. |
| `e2e/dev/content-stress.spec.ts` | Measures every primitive × content state × 5 widths against the invariants. Dev server only. |
| `e2e/layout-geometry.spec.ts` | The same invariants over the real routes with real content — the assembled page, not the primitive. |
| `e2e/forced-colors.spec.ts` | Proves a focus indicator survives `forced-colors: active`, where the ring is suppressed. |
| `app/dev/ui/content-stress/stressMatrix.ts` | The content states and the case list. Counts are derived from it. |
| `app/dev/ui/content-stress/ContentStressPage.tsx` | The dev-only fixture page (`/dev/ui/content-stress`). |
| `shared/ui/common/chromeLink.ts` | Class contracts for chrome links — the touch height and the display mode that makes it apply. |
| `scripts/check-coverage.mjs` | Runs the coverage suite and refuses a report that silently dropped files. |
| `scripts/check-cross-browser-selection.mjs` | Refuses a cross-browser run where an engine collected no tests. |
| `scripts/check-bundle-budget.mjs` | `size:check`: brotli first-load JS of the build (shared + heaviest public route) against `scripts/bundle-budget.json`. Reads `.next` manifests; full phase only, after `build`. |

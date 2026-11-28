# Next.js SEO Template

Production-ready Next.js template optimized for SEO, performance, and developer experience.

**Architecture:** Feature-Sliced Design (FSD) for maximum scalability.

## Forking this template — rename checklist

After cloning and `npm run prepare`, run one command from the repository root. It reads and writes files only: no install, no network, no `gh`, and git history is never touched.

```bash
npm run fork:init -- --name my-app --title "My App" [--holder "My Company Ltd"] [--private] [--dry-run]
```

It refuses on a dirty working tree, on an invalid package name, an empty title or an unknown option, and on a second run (it writes `.template-origin.json`, and that file's presence is the refusal). A successful run also removes the command from your fork (the script, its test, the `package.json` entry and this description of it, leaving the list below) so your gate does not carry a test of a one-time tool; `docs:check` judges that final tree, and if it is red the command stays whole. What it does:

- **Identity** — the `package.json` name and both root entries of `package-lock.json`; the product title in `messages/en.json` (`meta.root.titleDefault`, `titleTemplate`, `siteName` and the `meta.home.description` greeting), the footer copyright line, the title expectations of `app/[locale]/page.test.tsx` and `e2e/smoke.spec.ts`, the heading of this file and the dev banner in `scripts/startup.js`; the name in the title lines of `AGENTS.md`, `SECURITY_REQUIREMENTS.md` and the brain files, and in the rate-limit key prefix of `shared/lib/upstashRateLimit.ts`; the `LICENSE` copyright holder when `--holder` is given.
- **Release start** — the version restarts at `0.1.0` in `package.json`, the lock file and `.release-please-manifest.json`; `CHANGELOG.md` restarts empty; `bootstrap-sha` in `release-please-config.json` becomes your repository's current commit, so the first release notes do not replay the template's history.
- **Origin record** — `.template-origin.json` names the template, its version and its commit.
- **Decision history** — `.cursor/brain/DECISIONS.md` starts with its header, an empty index and a pointer at the template's version; the pointers into the old entries in other docs become quoted entry names, which `docs:check` does not pin. The script runs `docs:check` at the end and exits 1 if it is red.
- **`--private`** — for a private repository without a code-scanning licence: the `codeql` job in `.github/workflows/security.yml` and its required check in `.github/ruleset.json` leave together. Sources: [CI/CD](#-cicd).
- **What is left** — printed at the end, in order, with the exact `gh` commands: enable Actions, the permission for Actions to open pull requests, the `gate-change` label, one pull request, then the ruleset ([why in this order](#what-your-fork-does-not-inherit)), and the settings that are only switches.

What it does not do, and you decide:

- **Site copy and metadata** — `keywords`, `authors` and `creator` in `generateMetadata` of `app/[locale]/layout.tsx`; `home.title`, `home.description`, `meta.root.description` and `meta.home.description` in `messages/<locale>.json`; the description under the heading of this file.
- **Social preview card** — `app/[locale]/opengraph-image.tsx` is a plain site-name card; the one in `example-form/` re-exports it, so restyle the card once or give each page its own.
- **Production origin** — set `NEXT_PUBLIC_APP_URL` to your real origin in each environment (it drives `metadataBase`, the sitemap and `hreflang`). The `*.invalid` build placeholder in `.env.example`, `.github/workflows/ci.yml` and `.husky/pre-push` stays: a package name is not a host name, and the placeholder never resolves.
- **Rate-limit key prefix** — `PREFIX` in `shared/lib/upstashRateLimit.ts` carries the template name. Rename it when an Upstash Redis is shared with another app, with a test beside the file (the commit hook refuses a staged source file without one).
- **Languages** — the locale set stays `['en']` until you decide ([Adding Languages](#adding-languages)).
- **Palette and rule assumptions** — `.cursor/rules/project-config.mdc` and the theme tokens in `app/globals.css`.
- **Licence** — MIT suits an open project; for a **proprietary/commercial** app remove `LICENSE` and set `package.json` `"license": "UNLICENSED"` (the repo is already `private`).
- **Template scaffolding** — it stays: it is live code and gate fixtures. When you outgrow it, follow the restore playbook and `.cursor/brain/SKELETONS.md`.
- **Repository layout** — keep the app at the git root: `scripts/check-hooks.mjs` refuses to run from a subfolder of the repository, because every gate script reads git paths relative to the repository root.
- **Version holds** — keep `scripts/version-holds.json`: `verify` fails on a drift, and each hold is re-checked against your own Dependabot PRs, lifted when its condition is met.

## 🚀 Features

### Core Stack

- **Next.js 16** with App Router
- **React 19** with automatic JSX runtime
- **TypeScript** strict mode
- **Tailwind CSS v4** (PostCSS + `app/globals.css` theme tokens) + Shadcn-style UI in `shared/ui/`
- **Zustand** for client-side state management
- **next-intl** for App Router SSR i18n (`[locale]` segment, localized metadata, `hreflang`)
- **Vitest** + Testing Library for testing

### Performance & SEO

- ✅ **Bundle optimization** — see Performance Metrics. Run `npm run build:analyze` to see breakdown.
- ✅ **Vendor chunking** - via `optimizePackageImports` + webpack cache groups
- ✅ **Tree-shaking** via `optimizePackageImports`
- ✅ **Image optimization** - AVIF/WebP formats, responsive sizes
- ✅ **ISR** - `/` (revalidate 1h) and `/example-form` (revalidate 30m) are statically generated at build time
- ✅ **Cache-Control headers** - optimized API caching
- ✅ **Metadata API** - automatic meta tags, Open Graph, Twitter Cards
- ✅ **Sitemap** generation (`app/sitemap.ts`)
- ✅ **Robots.txt** configuration (`app/robots.ts`)
- ✅ **Web Vitals tracking** - Core Web Vitals monitoring

### Security

- ✅ **Edge proxy** (`proxy.ts`) - stricter CSP + rate limits for `/api/*` and `/dev/*`
- ✅ **Rate limiting** - 100 requests/minute for API routes and Server Actions
- ✅ **Security headers** - static set in `next.config.ts`, CSP override on API/dev via `proxy.ts`
- ✅ **Input validation** - Zod schemas for forms and API routes

### Developer Experience

- ✅ **Cursor rules** - pipeline + FSD, testing, and workflow (see `.cursor/rules/`)
- ✅ **ESLint Flat Config** - modern linting setup
- ✅ **Prettier** - code formatting
- ✅ **Husky hooks** - pre-commit and commit-msg validation
- ✅ **CI/CD** - GitHub Actions workflow
- ✅ **Structured logging** - JSON format in production
- ✅ **Health check** endpoint (`/api/health`)

### Error Handling

- ✅ **Error boundaries** (`app/[locale]/error.tsx` + root `app/global-error.tsx`)
- ✅ **404 page** (`app/[locale]/not-found.tsx`)
- **Available in `shared/ui`, not wired into any route by default:** `ErrorBoundary` (`shared/ui/common/ErrorBoundary`), `Loading` (`shared/ui/common/Loading`) and `WithSuspense` (`shared/ui/hocs/WithSuspense`). Import them where a client subtree needs a fallback.
- ✅ **Error logging** - structured error tracking

### Forms & Validation

- ✅ **React Hook Form** integration
- ✅ **Zod** schema validation
- ✅ **Server Actions** for form submission
- ✅ **Example form** at `/example-form`

### API Routes

- ✅ **RESTful API** examples (`app/api/example-form/route.ts`)
- ✅ **Health check** endpoint (`app/api/health/route.ts`)
- ✅ **Error handling** in API routes
- ✅ **Cache-Control headers** for optimal caching
- ✅ **Type-safe** request/response handling

## 📦 Quick Start

Prerequisites: Node 24.15.0 or newer (`.nvmrc`), npm 11.10 or newer (`engine-strict` refuses an older one), and `lsof` on the `PATH`: the push gate's preflight uses it to clear its own port (macOS ships it; Debian/Ubuntu: `sudo apt-get install lsof`).

```bash
# Install dependencies
npm install

# Install git hooks once (lifecycle scripts are disabled via .npmrc)
npm run prepare

# Run the type check once before the first commit: it writes the route types ESLint reads for
# next/root-params, and until then a commit that stages a file importing it fails lint (no-unsafe-*)
npm run typecheck

# Create .env.local: the production build requires NEXT_PUBLIC_APP_URL, and the example sets it
cp .env.example .env.local

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Build & lint notes (Next 16)

- **`npm run build`** runs **`next build --webpack`** because `next.config.ts` customizes **webpack** `splitChunks` (vendor caching for React, Next, Zustand, i18n, forms, UI). Use **`npm run build:turbo`** only if you accept Turbopack defaults without those splits.
- **`npm run lint`** calls the linters directly. The **`next lint`** subcommand is not available on this Next major version.
- **Enterprise verification**: **`npm run verify:enterprise`** (alias `npm run verify`) is the offline gate; its stages, in order, are in `scripts/gate-tiers.json` (`checks.<name>.chain`; see also § Commands in this README). Husky **pre-push** runs the phase-aware push gate (`npm run verify:push`); the push runs the whole gate whatever the diff holds, and CI always runs the full chain. The harness's own tests live in gatelaw (`.gatelaw.json` lists the scripts `gatelaw sync` copied in and the tests it removed); this repository keeps the tests that read it (the files named `*.repo.test.mjs` and the guards over its configs) and byte-identical copies of the three that scan every file under `scripts/` (`output-limits`, `self-test-capture`, `is-entry-point`). The gate law (what runs at which moment, what is forbidden by hand): `AGENTS.md` § Commands (exact) › _The tier law_. Phases and stage timings: `.cursor/brain/VERIFICATION.md`. **`npm run bench:verify`** prints per-step durations. First-time browsers: `npm run test:e2e:install`.
- **Mutation testing**: **`npm run test:mutation`** (StrykerJS) measures test strength — whether the suite would catch a wrong implementation, not just execute the code. Runs as a weekly `mutation.yml` CI job with a measured floor (`thresholds.break` in `stryker.config.json`), deliberately outside `verify` because a full run costs minutes. It runs the suite in the `forks` pool, as `vitest run` does (`vitest.pool` in `stryker.config.json`; `scripts/mutation-scope.test.mjs` holds the two together), and `npx stryker run --dryRunOnly --concurrency 4` checks that the suite loads under it without mutating anything.

### Security (production)

- **CSP**: static policy on pages via **`next.config.ts`**; per-request **nonce** + **`strict-dynamic`** for `script-src` on **`/api/*`** and **`/dev/*`** only (development keeps relaxed rules for HMR).
- **Headers**: HSTS (**`preload`** — [submit the domain](https://hstspreload.org/) before relying on preload in browsers), **COOP** / **CORP**, frame protections, Permissions-Policy — baseline from **`next.config.ts`**, CSP tightened in **`proxy.ts`** for matched routes.
- **Rate limiting**: set **`UPSTASH_REDIS_REST_URL`** and **`UPSTASH_REDIS_REST_TOKEN`** in your local or deployment environment for **sliding-window** limits shared across regions; otherwise **in-memory** fallback (edge isolate).
- **`/dev/*`**: returns **404 in production** (no webpack entry hacks).

## 📁 Project Structure (FSD)

```
app/                    # Next.js App Router (routing layer)
  ├── api/             # API routes (by domain)
  │   ├── example-form/
  │   └── health/
  ├── actions/          # Server Actions (by domain)
  │   └── example-form.ts
  ├── [locale]/         # Locale segment (next-intl SSR), the root layout's folder
  │   ├── layout.tsx   # Root layout: <html lang>, fonts, title template, NextIntlClientProvider (Header/Footer)
  │   ├── page.tsx     # Home; localized generateMetadata (buildPageMetadata)
  │   ├── opengraph-image.tsx # Social preview card (og:image / twitter:image)
  │   ├── error.tsx    # Locale error boundary
  │   ├── not-found.tsx # Locale-scoped 404
  │   ├── [...rest]/    # Catch-all page: notFound(), so an unmatched path renders the 404 inside the layout
  │   └── example-form/
  ├── dev/ui/           # Dev playground: the second root layout (404 in production)
  ├── providers.tsx     # Client providers (analytics)
  ├── global-error.tsx  # Root catastrophic-error boundary
  ├── sitemap.ts        # Sitemap with per-route xhtml:link hreflang entries
  └── robots.ts         # Robots.txt config

i18n/                   # next-intl configuration
  ├── routing.ts        # defineRouting({ locales, defaultLocale })
  ├── request.ts        # getRequestConfig (locale from next/root-params, messages loader)
  └── navigation.ts     # createNavigation (typed Link / redirect / hooks)

messages/               # Translation sources (single source of truth)
  └── en.json

shared/                 # Shared code (reusable)
  ├── ui/              # UI components (Shadcn)
  │   ├── common/      # Common components (Header, Footer, ErrorBoundary)
  │   ├── hocs/        # Higher-order components
  │   ├── button.tsx
  │   └── input.tsx
  ├── lib/             # Utilities and configs
  │   ├── logger.ts    # Structured logging
  │   └── test-utils/  # Test utilities (NextIntlClientProvider wrapper)
  ├── types/           # Shared TypeScript types
  └── constants/       # Shared constants

features/               # Features (isolated)
  └── example-form/     # Example form feature
      ├── ui/          # UI components
      ├── model/       # Business logic, schemas
      └── index.ts     # Public API
```

## 🎯 Key Concepts

### Layouts in Next.js App Router

**Root Layout (`app/[locale]/layout.tsx`):**

- A layout with no layout above it is a root layout; this template has no layout file directly under `app/`, so the locale layout renders `<html lang>` and `<body>`
- Wraps all localized pages and contains Header and Footer (shared across them)
- Sits under the `[locale]` segment, so `next/root-params` can hand the locale to `i18n/request.ts`
- Not re-rendered on navigation (unlike SPA)
- `app/dev/ui/layout.tsx` is a second root layout (the dev playground); moving between root layouts is a full page load

**Nested Layouts:**

- Each route group can have its own `layout.tsx`
- Useful for different sections (marketing, dashboard, etc.)

```typescript
// app/[locale]/layout.tsx - Root layout (applies to all localized pages)
export default async function RootLayout({ children, params }) {
    const { locale } = await params;
    return (
        <html lang={locale}>
            <body>
                <Header />      {/* Shared header */}
                <main>{children}</main>
                <Footer />      {/* Shared footer */}
            </body>
        </html>
    );
}
```

### Pages vs Layouts

- **Pages** (`page.tsx`) - Route content, can have metadata
- **Layouts** (`layout.tsx`) - Shared UI, persist across navigation
- **Templates** (`template.tsx`) - Re-render on navigation (rarely used)

### Server vs Client Components

- **Server Components** (default) - No 'use client', runs on server
- **Client Components** - Add 'use client', can use hooks and browser APIs

## 🛠️ Commands

The commands an agent or a developer runs per change (`verify:iter`, `verify:measure`, `e2e:one`, `test:one`, `probe`, `verify:push`, `trace:report`, `docs:check`, `fix`) are in `AGENTS.md` § Commands (exact); the law for which moment runs what is its _tier law_. Everything else:

```bash
# Development and build
npm run dev              # Next.js dev server with Turbopack (default, faster)
npm run dev:webpack      # Webpack dev server (parity with the production build)
npm run build            # Production build (`next build --webpack`, custom vendor chunks)
npm run build:analyze    # Build with the bundle analyzer
npm run build:turbo      # Turbopack build (no custom webpack splits)
npm run start            # Serve the production build (after npm run build)
npm run size:check       # first-load JS budget over an existing build (scripts/bundle-budget.json)

# Checks: drill-downs on a specific failure, none of them is a moment
npm run lint             # the lint pass over the repo, warnings denied
npm run lint:oxlint      # the Oxc pass alone
npm run typecheck        # the type check; drops stale generated route types and writes the current ones first (`type-check` is an alias)
npm run format           # Prettier write
npm run format:check     # Prettier check
npm test                 # unit tests (the gate uses test:coverage)
npm run test:watch       # watch mode
npm run test:coverage    # coverage report with thresholds
npm run test:mutation    # StrykerJS strength gate, weekly CI job, not in verify
npm run test:e2e         # Playwright (dev server locally unless CI=true)
npm run test:e2e:prod    # Playwright against `next start` (what the gate runs)
npm run test:e2e:ui      # Playwright UI mode
npm run test:e2e:headed  # Playwright with a visible browser
npm run test:e2e:install # one-time Chromium install for Playwright
npm run smoke:dev        # Turbopack dev smoke on its own (e2e/dev/, port 3003)
npm run audit:gate       # fail-closed audit with a self-expiring allowlist
npm run lock:age         # a changed lockfile version younger than the .npmrc cooldown fails; allowances: scripts/lock-age-allowlist.json
npm run gate:integrity   # lists the gate files and suppressions this branch changes vs the default branch, origin/master else origin/main (CI: PR base)

# The chain the push and CI run (not desk tools)
npm run verify:enterprise  # the offline gate: every check CI runs except the network-bound ones (stages: scripts/gate-tiers.json)
npm run verify:ci          # the CI gate: phase-1 pre-push and the CI validate job
npm run verify:full        # predicts the whole CI pipeline, the dev-smoke job included
npm run bench:verify       # time each stage of the verify chain; `-- --run <script>` runs a script's steps as the push does
```

## Releases

Versions follow the commit types (commitlint enforces Conventional Commits): `feat` → minor, `fix` → patch, a `!` or a `BREAKING CHANGE` footer → major. `.github/workflows/release.yml` keeps one release pull request open with the next version, the `CHANGELOG.md` entry, `package.json` and the lock file; merging it tags `v<version>` and publishes the GitHub release. Nothing goes to npm — a template is forked, not installed. The starting point is `.release-please-manifest.json` (keep it equal to `package.json`); commits before `bootstrap-sha` in `release-please-config.json` are not part of the first changelog.

## 📚 Examples

### API Route with Caching

```typescript
// app/api/example/route.ts
import { NextResponse } from 'next/server';

export async function GET(): Promise<NextResponse> {
    return NextResponse.json(
        { data: 'example' },
        {
            headers: {
                'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300'
            }
        }
    );
}
```

### Server Action

```typescript
// app/actions/example.ts
'use server';

import { z } from '@/shared/lib/zod';

const schema = z.object({
    name: z.string().min(1)
});

export async function exampleAction(formData: FormData) {
    const data = schema.parse({
        name: formData.get('name')
    });
    // Process data...
    return { success: true };
}
```

### Page with ISR

```typescript
// app/page.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Home',
    description: 'Welcome'
};

// ISR: Revalidate every hour
export const revalidate = 3600;

export default function HomePage() {
    return <div>Home</div>;
}
```

### Form with Validation

See `features/example-form/` for complete example:

- React Hook Form integration
- Zod schema validation
- Server Action integration
- Loading states
- Error handling

### Using Web Vitals

```typescript
// Already integrated in app/providers.tsx
// Automatically tracks CLS, INP, FCP, LCP, TTFB
```

### Using Logger

```typescript
import { logger } from '@/shared/lib';

logger.info('User action', { userId: '123' });
logger.error('API error', error, { endpoint: '/api/users' });
```

## 🌐 Internationalization (next-intl SSR)

### Structure

```
i18n/
  routing.ts        # defineRouting({ locales: ['en'], defaultLocale: 'en' })
  request.ts        # getRequestConfig — validates locale, loads messages
  navigation.ts     # createNavigation — typed Link / redirect / hooks

messages/
  en.json           # Flat namespace tree: common, errors, home, meta, ...

app/[locale]/
  layout.tsx        # root layout: <html lang>, NextIntlClientProvider
  page.tsx          # localized generateMetadata (buildPageMetadata: alternates.languages, openGraph, twitter)
```

### Usage — Server Components

```typescript
// app/[locale]/page.tsx
import { requireLocale } from '@/i18n/request-locale';
import { buildPageMetadata } from '@/shared/lib/pageMetadata';

export const generateMetadata = async ({ params }) => {
    const { locale } = await params;
    // title, description, canonical, hreflang, openGraph and twitter from `meta.home`
    return buildPageMetadata({ locale: requireLocale(locale), page: 'home', path: '' });
};
```

### Usage — Client Components

```typescript
'use client';

import { useTranslations } from 'next-intl';

export const Component = () => {
    const t = useTranslations('home');
    return <h1>{t('title')}</h1>;
};
```

### Usage — Server Actions

A Server Action cannot read the locale from the request (`next/root-params` throws there), so the caller sends it and the action validates it before use:

```typescript
'use server';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { routing } from '@/i18n/routing';

export async function exampleAction(formData: FormData) {
    const sent = formData.get('locale');
    const locale =
        typeof sent === 'string' && hasLocale(routing.locales, sent) ? sent : routing.defaultLocale;
    const t = await getTranslations({ locale, namespace: 'common.form' });
    return { success: true, message: t('submittedSuccessfully') };
}
```

### Adding Languages

1. Add the code to `locales` in `i18n/routing.ts`
2. Create `messages/<code>.json` (copy `en.json`, translate values)
3. Middleware and `alternates.languages` pick up the new locale automatically

### Caveat — title.template cascade

Next.js does **not** apply `title.template` to the segment that defines it — only to the segments below it. The brand chrome (`title.default` + `title.template`, read from `meta.root` in the messages) lives in the root layout `app/[locale]/layout.tsx`, so the home page, which sits in that same segment, would lose the suffix. `buildPageMetadata` therefore states the home title in full (`title.absolute`) and leaves every page below the locale root bare for the template to wrap. A new page at the locale root needs the same treatment.

### Caveat — a page's `openGraph` replaces the layout's

Next.js merges metadata one key deep: a page that sets `openGraph` (or `twitter`) replaces the layout's whole object, not its fields. A page that states only a `title` therefore shares the home page's `og:url`, and an `opengraph-image` file in the layout's segment does not reach it. `buildPageMetadata` (`shared/lib/pageMetadata.ts`) states the full object for each page, and a page that uses it needs an `opengraph-image.tsx` beside its `page.tsx` (a guard test in `shared/lib/pageMetadata.test.ts` fails without one). Add a page: a `meta.<page>` block in `messages/<locale>.json`, the helper call, and the one-line image re-export.

## 🔒 Security Features

### Edge proxy (`proxy.ts`)

- Per-request CSP (nonce + `strict-dynamic` in production) for `/api/*` and `/dev/*`
- Rate limiting (100 req/min) for matched routes
- Production **404** for `/dev/*`

### Security Headers

- **Static** (all routes): HSTS (production), X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, Reporting-Endpoints, COOP, CORP, baseline CSP — `next.config.ts` `headers()`
- **Dynamic CSP** (matched routes only): nonce + `strict-dynamic` for `script-src` — `proxy.ts`

## 📊 Performance Metrics

### Bundle Sizes

- **First Load JS (brotli):** the full-phase gate runs `npm run size:check` against the limits in `scripts/bundle-budget.json` (shared by every route, and the heaviest public route). What is measured, the baseline, and how to move a limit: `.cursor/brain/DECISIONS.md` § "First-load JS budget". `npm run build:analyze` gives a breakdown.
- **Vendor chunks:** `optimizePackageImports` + webpack cache groups (React, Next, Zustand, i18n, forms, UI)

### Optimizations

- ✅ Vendor chunking via webpack cache groups
- ✅ Tree-shaking (package imports)
- ✅ Code splitting (dynamic imports)
- ✅ Image optimization (AVIF/WebP)
- ✅ Font optimization (next/font)
- ✅ ISR for `/` and `/example-form`
- ✅ API route caching

## 🧪 Testing

### Setup

- **Vitest** - Test runner
- **Testing Library** - Component testing
- **Test utilities** - `renderWithProviders` helper

### Running Tests

```bash
npm test                 # Run all tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
npm run test:mutation    # StrykerJS mutation score (test strength) — weekly CI job
```

### Example Test

```typescript
import { renderWithProviders } from '@/shared/lib/test-utils/test-utils';
import { Component } from './Component';

describe('Component', () => {
    it('renders correctly', () => {
        const { getByText } = renderWithProviders(<Component />);
        expect(getByText('Hello')).toBeInTheDocument();
    });
});
```

## 📖 Documentation

### Architecture

- **FSD Architecture** - Feature-Sliced Design principles
- **Import Rules** - Layer dependencies (app → features → shared; add `entities/` when you need domain slices)
- **Component Patterns** - Server vs Client Components

### Development Guidelines

See `.cursor/rules/` for comprehensive guidelines:

- `react-patterns.mdc` - React 19 + Next.js patterns
- `routing.mdc` - File-based routing
- `fsd-architecture.mdc` - FSD rules
- `performance.mdc` - Performance optimizations
- `testing.mdc` - Testing patterns
- `workflow.mdc` - Git workflow and commits

## 🔧 Configuration

### Environment Variables

**Do this once after cloning** — the verify gate builds, and the production build
requires `NEXT_PUBLIC_APP_URL`:

```bash
cp .env.example .env.local
```

`next dev` needs nothing: the schema in `shared/lib/env.ts` defaults to
`http://localhost:3000` outside production. The production build is the strict
path — it requires the variable **and rejects localhost values**, because a
localhost origin would bake into prerendered metadata, the sitemap and `hreflang`
and ship to crawlers. That is why `.env.example` carries a `.invalid` placeholder
rather than a localhost URL: copying it has to leave you with a gate that passes.

`scripts/check-build-env.mjs` runs before the build and reports this in one line
if the value is missing or local. CI injects the same placeholder at the workflow
level, so it never needs a file.

### Next.js Config

Key optimizations in `next.config.ts`:

- Bundle analyzer
- Package imports optimization via `experimental.optimizePackageImports` (see next.config.ts)
- Webpack chunking strategy
- Image optimization
- Security headers (`headers()` + `proxy.ts` CSP on API/dev)

## 🚦 CI/CD

GitHub Actions (`.github/workflows/ci.yml`, Node 24.x, `npm ci --ignore-scripts`): `validate` is a
single `npm run verify:ci` step (the whole CI chain — one step on purpose, so the
workflow cannot drift from the script); `dev-smoke` runs the Turbopack dev smoke (`npm run smoke:dev`), the one path `validate` cannot see because `build` uses webpack; `cross-browser` re-runs the geometry specs on Firefox and WebKit in the official Playwright image, its tag read from the lock file by the `playwright-image` job (`.cursor/brain/DECISIONS.md` has the why). `security.yml` runs gitleaks, CodeQL and zizmor over the workflows on push, PR and a
weekly cron; the zizmor job (`Workflow audit (zizmor)`) is a required check in `.github/ruleset.json` and
fails on findings of medium severity or above. Reproduce it locally with `uvx zizmor@1.30.1 .github/workflows`:
it is pinned to the version CI runs and reads the same `.github/zizmor.yml`, so it gives the CI verdict
online or offline. `mutation.yml` is the weekly StrykerJS strength gate. What runs at which moment locally:
`AGENTS.md` § Commands (exact) › _The tier law_.

**`dependabot-auto-merge.yml`** — on a pull request opened by Dependabot whose highest update is a patch or a
minor, asks GitHub to enable auto-merge (squash); GitHub merges it once every required check is green. A major
stays for a human. The job never merges, approves or bypasses anything; it ends green with a note, and
requests nothing, when the repository does not allow auto-merge or the default branch has no required status check.

**CodeQL works on a public repository, or on a private one with a license.** `security.yml` runs `codeql` on
every pull request and `.github/ruleset.json` requires its check,
`CodeQL (JavaScript / TypeScript) (javascript-typescript)`. On a **public** repository code scanning is free:
"Some of these features, such as code scanning and secret scanning, are enabled for public repositories by default"
([About GitHub Advanced Security](https://docs.github.com/en/get-started/learning-about-github/about-github-advanced-security)).
A **private** repository needs a GitHub Code Security license ("If you want to use code scanning on private
repositories, you need a GitHub Code Security license",
[About code scanning](https://docs.github.com/en/code-security/code-scanning/introduction-to-code-scanning/about-code-scanning)),
and only a GitHub Team or GitHub Enterprise plan can buy one ("You must be on a GitHub Team or GitHub
Enterprise plan in order to purchase GitHub Code Security", first link). Without it the job fails with
"Code scanning is not enabled for this repository", and a required check that can never pass teaches people
to ignore red. A private fork therefore either gets the license, or deletes the `codeql` job and that
required check from `.github/ruleset.json` in the same commit. This template is public and keeps both.

## 📝 Code Quality

### Pre-commit Hooks (Husky)

- **pre-commit:** `lint-staged` autofix on the staged files, then the TDD sibling gate (a staged source file
  needs a test sibling that is tracked or staged in the same index; the first commit of a repository is not judged,
  as nothing earlier exists to compare with), then the repo-wide
  cheap checks (listed in `.husky/pre-commit`; the remedy on refusal: `npm run fix && git add -u`)
- **commit-msg:** commitlint (`type(scope): subject`, max 96 chars)
- **pre-push:** `npm run verify:push`, phase-aware — the moments and what is never run by hand are defined
  once in `AGENTS.md` § Commands (exact) › _The tier law_

The hooks exist only after `npm run prepare` (lifecycle scripts are disabled via `.npmrc`). `check-hooks` is the first
step of `verify:iter` and of `verify`: on a clone without hooks they stop with "Git hooks are not installed", so a push
cannot go out with no gate and no output. The check also reads the hook files: a hook with a body under `.husky/` and
no executable file where git looks for it is refused by name.

### Commit Format

Follow conventional commits:

```
feat(scope): add new feature
fix(ui): handle form validation errors
chore(deps): update dependencies
```

## 🎨 UI Components

### Shadcn UI

Components are in `shared/ui/`:

- `Button` - Multiple variants and sizes
- `Input` - Form input with validation
- `ErrorBoundary` - Error handling component for client subtrees (available, not used by any route by default)
- `Header` - Site header with navigation
- `Footer` - Site footer

## 🌍 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Setup

1. Set environment variables
2. Configure the domain through `NEXT_PUBLIC_APP_URL` (it feeds `metadataBase` in `app/[locale]/layout.tsx`)
3. Update `app/sitemap.ts` and `app/robots.ts` URLs

### Performance Checklist

- ✅ First Load JS held by a budget in the gate (`npm run size:check`, see Performance Metrics)
- ✅ ISR for `/` and `/example-form`
- ✅ Cache-Control headers for API routes
- ✅ Security headers (`next.config.ts` + `proxy.ts`)
- ✅ Web Vitals tracking enabled

## Removed dependencies (restore playbook)

- **Web-vitals wrapper** — removed (nothing under `shared/lib/` wraps it); the app reports via `useReportWebVitals` from `next/web-vitals` (`app/WebVitalsReporter.tsx`). The raw **`web-vitals`** package is an explicit dependency for fork-time access to attribution metrics not exposed by the wrapper (see `.cursor/brain/DECISIONS.md` § "`web-vitals` is an explicit dependency next to `next/web-vitals`"). To restore the wrapper module, recreate it and re-export from `shared/lib/index.ts` — no install needed.

## Troubleshooting — stale content in dev

Seeing old errors, old strings, or stale UI in a normal tab while incognito looks fine? The repo ships **no** client-side persistence (no Service Worker, no `localStorage` writes, no `manifest.json`, no custom `Cache-Control` on HTML). Staleness is almost always **browser or build-cache state** — not this codebase. Common causes, cheapest to nuclear:

- **Chrome DevTools → Console → Preserve log = OFF.** When ON, errors from previous navigations keep showing after the fix ships. Incognito starts with a fresh console.
- **bfcache (back/forward cache).** Hitting the browser Back button restores a DOM snapshot, not a fresh render. This is a browser feature, not a bug — open the page fresh to re-render.
- **`.next/cache/` drift after config or route changes.** When you change `next.config.ts`, i18n messages, or segment metadata, the incremental cache can serve the old tree. Run `npm run clean` to wipe `.next` and rebuild from scratch.
- **Chrome memory/back-forward cache in the tab.** Hard-reload (`Cmd+Shift+R`) or close the tab; don't just reload.
- **Do NOT enable DevTools → Network → "Disable cache"** for day-to-day dev. Per [Vercel's guidance](https://vercel.com/guides/why-is-my-nextjs-code-not-updating) this masks real caching bugs and makes dev slower. Rely on Next defaults (`no-cache` in dev, `immutable` on hashed chunks in prod).
- **Do NOT add `Cache-Control: no-store` on HTML.** It keeps the page out of bfcache (Chrome restores a `no-store` page only when it judges that safe) and tanks back-nav UX.

Quick commands:

```bash
npm run clean         # nuke .next (last-resort)
npm run dev:clean     # wipe .next, then start the dev server
```

## Known trade-offs

- **CSP on static routes** uses a nonce-less baseline (`script-src 'self'` in production). Stricter nonce + `strict-dynamic` applies only on `/api/*` and `/dev/*` via `proxy.ts`.
- **Rate-limit identity** on non-Vercel hosts: set `RATE_LIMIT_TRUST_PROXY` to `vercel`, `first-hop`, or `none` so `X-Forwarded-For` is not trusted incorrectly.
- **Same-origin on APIs**: `POST`/`PUT`/`PATCH`/`DELETE` on `/api/example-form`, `/api/csp-report`, and `/api/vitals` require a matching `Origin` (same-tab `fetch` with `keepalive` instead of `sendBeacon` for vitals).

## 🤝 Contributing

1. Follow FSD architecture rules
2. Write tests for business logic (TDD)
3. Follow code style guidelines
4. Run `npm run lint` and `npm run format:check` before commit
5. Use conventional commit format

## 📄 License

MIT

## What your fork does not inherit

Files travel with a fork. Settings do not. Everything the gate needs is in the files — the husky hooks, the `verify` chain, the CI workflows, the agent docs — so a fork is fully working after `npm install && npm run prepare`. What it is NOT is protected, and nothing on screen says so.

Not inherited, and each one is a switch in your own repository's settings:

- **Rulesets and branch protection**, including every required status check. Until you add one, your default branch accepts any push, and the pull-request discipline this repository documents is a habit rather than a rule.
- **Actions permissions.** A fork starts with workflows disabled; GitHub asks you to enable them once, in the Actions tab. Until you do, the CI described here never runs, and a green screen means nobody looked.
- **Permission for Actions to open pull requests.** A new repository in a personal account starts with "Allow GitHub Actions to create and approve pull requests" switched off (GitHub's default; a repository in an organization takes the organization's choice). `.github/workflows/release.yml` opens its release pull request with the workflow's own token, so until the switch is on, every release run with a pull request to open fails with "GitHub Actions is not permitted to create or approve pull requests" (seen on a repository made from this template, 2026-10-24). Turn it on under Settings → Actions → General → Workflow permissions, then Save, or run `gh api --method PUT repos/OWNER/REPO/actions/permissions/workflow -f default_workflow_permissions=read -F can_approve_pull_request_reviews=true`. The `RELEASE_PLEASE_TOKEN` secret described in that workflow's header makes the switch unnecessary.
- **Auto-merge for Dependabot.** `dependabot-auto-merge.yml` needs the repository setting "Allow auto-merge" (Settings → General → Pull Requests) and a required status check on the default branch. Without either the job ends green and requests nothing. Auto-merge is only as strict as the required checks.
- **Secret scanning and push protection**, **CodeQL**, and **Dependabot alerts.** The Dependabot CONFIG file travels; the alerts it feeds are a setting.
- **The `gate-change` label and code owners.** The `gate-integrity` check (`.github/workflows/gate-integrity.yml`) lists every pull request that changes a path named in `scripts/gate-files.json` (the gate scripts and their tests, the hooks, workflows, rule files, lint, type, test and e2e configs, `AGENTS.md`), a gate key of `package.json` (`scripts`, `engines`, `lint-staged`, `overrides`), or adds a suppression, and fails until a reviewer who has read the list adds the label `gate-change`. A gate config that imports a helper (a setup or fixtures file) needs that helper listed too: `scripts/gate-config-coverage.test.mjs` fails until the manifest names it. Labels do not travel with a fork, so create it once: `gh label create gate-change --description "A reviewer has read the gate changes in this pull request"`. CI runs the pull request's own copy of the script, so a change to the script can vouch for itself: the boundary is the required `gate-integrity` check plus a human read, and the label is a request for that read, never the author's to add. A team fork also adds a `CODEOWNERS` file that names its maintainers on `scripts/gate-files.json` and on every path it lists (the template ships none, because the owners are yours) and sets `require_code_owner_review` in its ruleset. The job reads the pull request's labels from the API when it runs, so a re-run of any run (an old one included) sees the labels as they are now, and twin runs queue instead of cancelling each other. The event payload is not used: a pull request opened with the label fires two events at once, and the run that was cancelled for its twin could stay the one GitHub counted, leaving the merge blocked.

`.github/ruleset.json` is the protection this repository runs, written down so you can reproduce it with one command instead of clicking through a form:

```bash
gh api --method POST repos/OWNER/REPO/rulesets --input .github/ruleset.json
gh api repos/OWNER/REPO/rules/branches/master   # or main - whatever your default branch is
```

**A private fork on GitHub Free cannot post the ruleset:** the API answers 403 ("Upgrade to GitHub Pro or make this repository public"), so the required checks stay a convention you keep, not a boundary GitHub enforces, until the repository is public or the plan is paid. The file also requires `CodeQL (JavaScript / TypeScript) (javascript-typescript)`, which a private repository without a GitHub Code Security license cannot produce ([why](#-cicd)): delete the `codeql` job AND that entry in `.github/ruleset.json` together, in one commit. `npm run docs:check` fails on a required check no workflow produces, so removing only the job is caught.

The order matters, and this one costs least: enable Actions, open one pull request and let every check report its name at least once, then post the ruleset. A required check that has never reported is Pending forever, so posting it first blocks every pull request with no error message anywhere - which is why the pull request comes first. The file targets `~DEFAULT_BRANCH` rather than a branch name, so it survives a rename; the check names inside it are the ones these workflows actually produce, so if you rename a CI job, update this file in the same commit.

Two things in the files that a fork must handle on purpose (the decision history is not one of them: a fork starts its own `.cursor/brain/DECISIONS.md` on fork day, with a pointer at the template's history in this repository):

- **Keep `scripts/version-holds.json`.** It is the list of packages held below a major, with the reason and the lift condition, and `scripts/check-version-holds.mjs` fails the gate when `.github/dependabot.yml` and the list disagree. Delete a hold only in the commit that takes the major and removes its Dependabot ignore.
- **Re-check each hold against your own Dependabot pull requests.** The holds are measured against this template's dependency set. If a fork adds a plugin, a test runner or a toolchain piece, the same hold can lift earlier or a new one can appear; the first Dependabot PR for a held package is the moment to test it.

Two things that are NOT settings and are easy to miss. `.npmrc` disables lifecycle scripts on purpose, so `npm install` alone leaves you with no git hooks - `npm run prepare` once after cloning is what installs them. And the workflows trigger on `main` and `master` both, so renaming your default branch to either does not silently stop CI; any other name has to be added to the `branches:` filters, or nothing runs and every required check stays Pending.

## 🔒 Security

Headers and the CSP live in code (`next.config.ts`, `shared/lib/cspHeader.ts`, `proxy.ts`); the rules for sessions, tokens and money and the pre-deployment checklist are in `SECURITY_REQUIREMENTS.md`.

To report a vulnerability, follow `SECURITY.md`.

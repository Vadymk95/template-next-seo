# Next.js SEO Template

<!-- template:start -->

A Next.js 16 App Router starter built for search: server-rendered pages under a `[locale]` segment (next-intl), per-page metadata, social cards, sitemap and robots, a Content-Security-Policy, and rate limiting. React 19, TypeScript 6, Tailwind v4, Vitest and Playwright.

Press **Use this template**, then choose **Private**. Do not press Fork: a fork of a public repository is always public.

1. Clone your new repository and run:

    ```bash
    npm install && npm run setup -- --name my-app --title "My App"
    ```

    It renames the package (version back to 0.1.0) and the product title (the site description too) in `messages/en.json`, installs the git hooks (`.npmrc` turns install scripts off, so `npm install` alone installs none), generates the route types, then deletes itself. It refuses a dirty working tree. Review `git diff`, then commit.

<!-- template:end -->

Needs Node 24.15+ (`nvm use` reads `.nvmrc`), npm 11.10+ and git. gitleaks is optional locally: the push hook scans with it when it is installed, CI always does. One command, `npm run verify`, runs every check, at push and in CI.

## After setup

1. Enable Actions: open the Actions tab of your repository and switch workflows on if GitHub asks.
2. Open a first pull request and merge it once both checks, `verify` and `secrets`, have reported. A required check that never reported stays Pending, so the ruleset comes after this step, not before.
3. Import the ruleset from `.github/ruleset.json`: Settings, Rules, Rulesets, New ruleset, Import a ruleset. Or with the GitHub CLI:

    ```bash
    gh api --method POST repos/OWNER/REPO/rulesets --input .github/ruleset.json
    ```

    It protects the default branch and requires `verify` and `secrets`. It asks for no approving review, because the author of a pull request cannot approve it and a sole owner would block every merge; a team sets `required_approving_review_count` to 1 in its own copy first. **A ruleset does not work on a private repository on [GitHub Free](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets).** There, nothing blocks a push to the default branch: the pre-push hook is the gate, so merge only on a green CI by hand. To get enforcement, make the repository public or move to a paid plan.

4. Write your first real page and set your site copy (below), then deploy (below).

## Commands

```bash
npm run dev          # dev server on http://localhost:3000
npm run fix          # ESLint autofix, then Prettier
npm test             # unit tests
npm run test:e2e     # Playwright, Chromium, against the last build (npm run build first)
npm run verify       # the whole check
```

The steps of `verify` are the script in `package.json`. If the port of the browser tests is busy: `PORT=<n> npm run test:e2e`. CI also runs `npm run audit`. Hooks: lint-staged on commit, commitlint on the message, the audit of what ships and `verify` on push.

## NEXT_PUBLIC_APP_URL

Set it to your real public origin, for example `https://example.com`. It feeds `metadataBase`, the sitemap, `robots.txt` and the `hreflang` links. **It is required in a production build and must never be localhost**: `shared/lib/env.ts` fails the build on a missing or local value, because a localhost origin would ship to crawlers. `verify` and CI use the build placeholder `https://example.invalid`, which never resolves; it must never reach a deployed build. `next dev` needs nothing. Copy `.env.example` to `.env.local` for local values.

Next inlines every `NEXT_PUBLIC_*` value into the JavaScript bundle during `next build` ([self-hosting, environment variables](https://nextjs.org/docs/app/guides/self-hosting)), so build once per environment with that environment's value, and never put a secret behind that prefix.

## Deploy

`npm run build` then `npm run start` runs a Node.js server. Next.js "can be deployed to any provider that supports Node.js", and that server "supports all Next.js features" ([deploying](https://nextjs.org/docs/app/getting-started/deploying)). The template does not use `output: 'export'` (the docs list static export as the "Limited" option), so it runs the full server and routing is the server's job, not the host's: there is no `public/_redirects` and no rewrite rule to add. This was not tried on a host here.

- **Headers.** The security headers and the Content-Security-Policy are sent by Next itself (`next.config.ts`, `shared/lib/cspHeader.ts`), so the host needs no header file. Check the deployed response on a deep link such as `/example-form`. Details: `SECURITY_REQUIREMENTS.md`.
- **Rate limiting** covers `/api` and Server Actions, in memory per instance, and only with `TRUSTED_IP_HEADER` set to the header your host overwrites with the client address (`x-vercel-forwarded-for` is the default on Vercel; `cf-connecting-ip` behind Cloudflare; `x-real-ip` behind an nginx that sets it). Without it there is no limit and production logs one warning. For several instances use the rate-limit rule of your platform (a firewall rule) or a shared store.
- **CSP violations** are not collected. To collect them, add a `Reporting-Endpoints` header and a `report-to` directive that point at a reporting service.
- **Web Vitals** are not sent anywhere. To measure them, call `useReportWebVitals` from `next/web-vitals` in a client component and send the metrics to your own service.

## What setup does not do

- **Site copy and metadata**: `keywords`, `authors` and `creator` in `app/[locale]/layout.tsx`, and the `home` and `meta` blocks in `messages/en.json`.
- **Social card**: `app/[locale]/opengraph-image.tsx` is a plain site-name card, and each page has its own `opengraph-image.tsx` beside it. Restyle the card, or give each page its own.
- **Licence**: MIT suits an open project. For a closed one, replace `LICENSE` and set `"license": "UNLICENSED"` in `package.json`.
- **Locales**: the set stays `['en']` until you decide. English lives at `/`; a second language gets its prefix (`/de`) and then the sitemap and pages state hreflang. To add one, add the code to `i18n/routing.ts` and a `messages/<code>.json` with the same keys.
- **Repository layout**: keep the app at the git root. `npm run hooks:check` refuses to run from a subfolder.

## What was removed, and where to find it

The template used to ship a gate harness: phased push scripts, a docs checker, mutation testing, a second linter, extra browser engines, eighteen rule files, brain documents, slash commands, a dev-only layout fixture and a changelog. All of it is under the git tag `before-diet`:

```bash
git show before-diet:<path>
git ls-tree -r --name-only before-diet
```

Add one back only after a project has met the failure it answers twice.

To report a vulnerability, see `SECURITY.md`.

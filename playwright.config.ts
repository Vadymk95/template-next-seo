import { defineConfig, devices } from '@playwright/test';

import { isCrossBrowserEnabled, LAYOUT_SPEC_PATTERN } from './e2e/support/cross-browser';

// The server below (`next start` / `next dev`) listens on `PORT`, so the URL follows it: moving a run
// with `PORT=3100` alone must not leave the tests visiting 3000. `PLAYWRIGHT_BASE_URL` still wins.
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${process.env.PORT ?? '3000'}`;
const isCI = Boolean(process.env.CI);
// Server mode and runner sizing are two unrelated concerns and carry separate
// flags. PLAYWRIGHT_PROD_SERVER picks `next start` over `next dev` (the gate's
// `test:e2e:prod` sets it); the real CI keeps retries/video and pins one worker
// for a two-core runner. When one `CI` flag carried both meanings, a local gate
// that wanted the production server also inherited the single worker.
const isProdServer = Boolean(process.env.PLAYWRIGHT_PROD_SERVER);

/**
 * Local: starts `next dev` (Turbopack) unless a server already listens (reuseExistingServer).
 * Gate/CI: after `npm run build`, PLAYWRIGHT_PROD_SERVER=1 starts `next start` for production-like E2E.
 */
export default defineConfig({
    testDir: 'e2e',
    // Own output folder: Playwright writes `.last-run.json` into `outputDir`, and this config and
    // `playwright.dev.config.ts` both run inside the same push chain. A shared default folder lets
    // the second suite overwrite the first's last-failed record, so `--last-failed` would then
    // select the wrong tests, or none.
    outputDir: 'test-results/e2e',
    // `e2e/dev/**` belongs to playwright.dev.config.ts: it needs a Turbopack dev
    // server, which this project does not start. Without this the specs are
    // collected here too and run against the production server — and they can
    // PASS in that wrong mode, which makes the Turbopack coverage an illusion.
    testIgnore: ['dev/**', '**/*.test.{ts,tsx}'],
    fullyParallel: true,
    // A forgotten `.only` must fail the local gate too, not only CI.
    forbidOnly: isCI || isProdServer,
    retries: isCI ? 2 : 0,
    // A retry exists to survive an infrastructure blip, not to hide a test that is wrong half the
    // time: with this flag a test that passes only on a retry still fails the CI run, so the flake
    // is fixed or quarantined with a reason instead of staying green. Off CI there are no retries.
    failOnFlakyTests: isCI,
    ...(isCI ? { workers: 1 } : {}),
    // A red run must not cost a green run's wall clock: without a cap, every failure waits out its
    // own timeout, and CI's retries pay for each failure three times over. 10 is the measured
    // value — see DECISIONS.md "Playwright `maxFailures: 10`" for the numbers. The desk run against `next dev` (neither
    // flag set) stays uncapped — it is not what a push or CI pays for. Spread, not
    // `maxFailures: undefined`: `exactOptionalPropertyTypes` rejects an explicit `undefined` on an
    // optional property.
    ...(isCI || isProdServer ? { maxFailures: 10 } : {}),
    reporter: [['html', { open: 'never' }], ['list']],
    use: {
        baseURL,
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: isCI ? 'retain-on-failure' : 'off'
    },
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        ...(isCrossBrowserEnabled(process.env)
            ? [
                  {
                      name: 'firefox',
                      use: { ...devices['Desktop Firefox'] },
                      testMatch: LAYOUT_SPEC_PATTERN
                  },
                  /*
                   * WebKit is deliberately NOT in the PRODUCTION project list, and the reason is a
                   * measured platform interaction rather than a rendering difference.
                   *
                   * `next.config.ts` sends `Strict-Transport-Security` in production. This project runs
                   * `next start` over http://localhost, and WebKit APPLIES HSTS to localhost while
                   * Chromium exempts it — so every subresource is upgraded to `https://localhost`, every
                   * one fails with "A TLS error caused the secure connection to fail", and the page is
                   * measured with no stylesheet at all: `document.styleSheets` empty, the submit button
                   * 18px tall, the inputs 19px. Those numbers look like catastrophic layout defects and
                   * are an unstyled snapshot of a correctly-built page.
                   *
                   * Nothing here is wrong in production, where the origin IS https. What is unavailable
                   * is measuring a local production server in WebKit. WebKit still runs against the DEV
                   * server (`playwright.dev.config.ts`), which sends no HSTS, so the primitives keep
                   * their cross-engine coverage.
                   *
                   * Revisit when the production e2e can be served over TLS, or when the header is moved
                   * to the platform edge rather than the app.
                   */
                  {
                      name: 'webkit',
                      use: { ...devices['Desktop Safari'] },
                      testMatch: /$^/
                  }
              ]
            : [])
    ],
    webServer: {
        command: isProdServer ? 'npm run start' : 'npm run dev',
        url: baseURL,
        reuseExistingServer: !isProdServer,
        timeout: isCI ? 90_000 : 120_000,
        stdout: 'pipe',
        stderr: 'pipe'
    }
});

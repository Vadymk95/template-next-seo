import { defineConfig, devices } from '@playwright/test';

import { isCrossBrowserEnabled, LAYOUT_SPEC_PATTERN } from './e2e/support/cross-browser';

const baseURL = process.env.PLAYWRIGHT_DEV_BASE_URL ?? 'http://localhost:3003';
const isCI = Boolean(process.env.CI);
const crossBrowser = isCrossBrowserEnabled(process.env);

/**
 * Turbopack dev smoke, deliberately separate from the production gate.
 *
 * Why it exists: `dev` runs Turbopack and `build` runs webpack with a custom
 * `splitChunks` hook, so the gate only ever exercises the webpack output. A
 * Turbopack-only crash on a route would ship unnoticed.
 *
 * Why it is not in `verify`: a cold Turbopack boot costs 10-30s per run, a poor
 * trade on every local push for a path that breaks mainly when routing or
 * configuration changes. It runs as its own CI job instead, so it is mandatory on
 * every PR and cannot be forgotten, and `npm run verify:full` chains it locally.
 *
 * `playwright.config.ts` must keep `e2e/dev/**` in its `testIgnore`, or the
 * production project collects these specs and runs them against `next start` —
 * which can PASS, because a production build is quieter, making the Turbopack
 * coverage an illusion.
 */
export default defineConfig({
    testDir: 'e2e/dev',
    // Own output folder, same reason as playwright.config.ts: a shared default would let this
    // suite's `.last-run.json` overwrite (or be overwritten by) the gate config's.
    outputDir: 'test-results/dev',
    // `*.test.ts` and `*.test.tsx` under `e2e/` are pure Vitest siblings of a support module, not
    // browser specs.
    testIgnore: ['**/*.test.{ts,tsx}'],
    fullyParallel: false,
    forbidOnly: isCI,
    retries: isCI ? 2 : 0,
    // A retry exists to survive an infrastructure blip, not to hide a test that is wrong half the
    // time: with this flag a test that passes only on a retry still fails the CI run, so the flake
    // is fixed or quarantined with a reason instead of staying green. Off CI there are no retries.
    failOnFlakyTests: isCI,
    // Same cap as playwright.config.ts, same reason: without it every failing test waits out its own
    // timeout, and CI's retries pay for each failure three times over. This suite has no
    // production-server mode, so only CI caps it. Spread, not `maxFailures: undefined`:
    // `exactOptionalPropertyTypes` rejects an explicit `undefined` on an optional property.
    ...(isCI ? { maxFailures: 10 } : {}),
    reporter: [['html', { open: 'never' }], ['list']],
    use: {
        baseURL,
        trace: 'on-first-retry',
        screenshot: 'only-on-failure'
    },
    projects: [
        { name: 'dev-chromium', use: { ...devices['Desktop Chrome'] } },
        // Opt-in engines, scoped to the geometry specs. See `e2e/support/cross-browser.ts` for why they
        // are not in the default run and what actually differs between engines.
        ...(crossBrowser
            ? [
                  {
                      name: 'dev-firefox',
                      use: { ...devices['Desktop Firefox'] },
                      testMatch: LAYOUT_SPEC_PATTERN
                  },
                  {
                      name: 'dev-webkit',
                      use: { ...devices['Desktop Safari'] },
                      testMatch: LAYOUT_SPEC_PATTERN
                  }
              ]
            : [])
    ],
    webServer: {
        command: 'npm run dev -- --port 3003',
        url: baseURL,
        reuseExistingServer: false,
        timeout: 120_000,
        stdout: 'pipe',
        stderr: 'pipe'
    }
});

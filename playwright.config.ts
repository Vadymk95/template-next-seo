import { defineConfig, devices } from '@playwright/test';

// `next start` reads PORT too, so one variable moves the run off a busy port.
const port = Number(process.env.PORT ?? 3000);
const baseURL = `http://localhost:${String(port)}`;

// Browser tests always run against `next start` of the last build, in Chromium: that is the app as
// shipped, with its real CSP and security headers.
export default defineConfig({
    testDir: 'e2e',
    outputDir: 'test-results/e2e',
    fullyParallel: true,
    forbidOnly: true,
    // A retry turns a flake into a green line: fix the test instead.
    retries: 0,
    workers: 2,
    // A red run must not wait out every failure's timeout.
    maxFailures: 10,
    reporter: [['html', { open: 'never' }], ['list']],
    use: {
        baseURL,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure'
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    webServer: {
        command: 'npm run start',
        url: baseURL,
        // Always fresh: measure the build the run just made, never a server left over from another branch.
        reuseExistingServer: false,
        timeout: 120_000,
        stdout: 'pipe',
        stderr: 'pipe'
    }
});

import type { ConsoleMessage } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { expectNoSevereA11yViolations } from '@/e2e/support/a11y';

const ROUTES_WITHOUT_ERRORS = ['/en', '/en/example-form'] as const;

test.describe('Smoke', () => {
    test('the home page renders a heading and passes axe', async ({ page }) => {
        await page.goto('/en');
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 30_000 });
        await expectNoSevereA11yViolations(page);
    });

    test('a page load logs no error, loads no stylesheet as a script and hints no third-party origin', async ({
        page
    }) => {
        // The web-vitals beacon sits behind the API rate limiter, and a suite sharing one client
        // identity can exhaust it: the 429 console error would say nothing about the page under test.
        await page.route('**/api/vitals', (route) => route.fulfill({ status: 204 }));

        for (const path of ROUTES_WITHOUT_ERRORS) {
            const consoleErrors: string[] = [];
            const pageErrors: string[] = [];
            const onConsole = (message: ConsoleMessage): void => {
                if (message.type() === 'error') {
                    // The failing resource is named only by its location, not by the message text.
                    consoleErrors.push(`${message.text()} (${message.location().url})`);
                }
            };
            const onPageError = (error: Error): void => {
                pageErrors.push(error.message);
            };

            page.on('console', onConsole);
            page.on('pageerror', onPageError);
            await page.goto(path, { waitUntil: 'load' });
            page.off('console', onConsole);
            page.off('pageerror', onPageError);

            // A stylesheet in a script tag is refused under `X-Content-Type-Options: nosniff`, so the only
            // symptom is one console error per load. The vendor `splitChunks` groups put it there.
            const scriptSources = await page
                .locator('script[src]')
                .evaluateAll((scripts) => scripts.map((script) => script.getAttribute('src')));
            // `next/font` serves Google Fonts from this origin and nothing loads a tag manager, so a
            // `preconnect` or `dns-prefetch` hint to a third party only leaks the visit.
            const hinted = await page
                .locator('link[rel~="preconnect" i], link[rel~="dns-prefetch" i]')
                .evaluateAll((links) =>
                    links.map(
                        (link) => new URL(link.getAttribute('href') ?? '', location.href).origin
                    )
                );

            expect
                .soft(
                    scriptSources.filter((src) => src?.split('?')[0]?.endsWith('.css')),
                    `${path} stylesheets loaded as scripts`
                )
                .toEqual([]);
            expect.soft(consoleErrors, `${path} console errors`).toEqual([]);
            expect.soft(pageErrors, `${path} uncaught errors`).toEqual([]);
            expect
                .soft(
                    hinted.filter((origin) => origin !== new URL(page.url()).origin),
                    `${path} connection hints to other origins`
                )
                .toEqual([]);
        }
    });

    test('each page states its own social preview, and the image it names is served', async ({
        page,
        request
    }) => {
        // A page's `openGraph` replaces the layout's whole object, so a page that states no title and
        // url of its own shares the home page's preview.
        const previews = [];
        for (const path of ROUTES_WITHOUT_ERRORS) {
            await page.goto(path, { waitUntil: 'load' });

            // Read from the DOM: a missing tag is a null to assert on, not a locator timeout.
            const meta = (property: string): Promise<string | null> =>
                page.evaluate(
                    (name) =>
                        document
                            .querySelector(`meta[property="${name}"]`)
                            ?.getAttribute('content') ?? null,
                    property
                );
            previews.push({
                path,
                title: await meta('og:title'),
                url: await meta('og:url'),
                image: await meta('og:image')
            });
        }

        const [home, form] = previews;
        expect(home?.title, 'home og:title').toBeTruthy();
        expect(form?.title, 'example-form og:title').toBeTruthy();
        expect(form?.title).not.toBe(home?.title);
        expect(form?.url).not.toBe(home?.url);
        expect(new URL(form?.url ?? '').pathname).toBe('/en/example-form');

        for (const preview of previews) {
            expect(preview.image, `${preview.path} og:image`).toBeTruthy();
            const response = await request.get(new URL(preview.image ?? '').pathname);
            expect(response.status(), `${preview.path} og:image status`).toBe(200);
            expect(response.headers()['content-type']).toBe('image/png');
        }
    });
});

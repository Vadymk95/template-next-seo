import { expect, test } from '@playwright/test';

import { expectNoSevereA11yViolations } from '@/e2e/support/a11y';

test.describe('Example form page', () => {
    test('renders heading and form fields', async ({ page }) => {
        await page.goto('/en/example-form');
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 30_000 });
        await expect(page.getByLabel(/name/i)).toBeVisible();
        await expect(page.getByLabel(/email/i)).toBeVisible();
        await expectNoSevereA11yViolations(page);
    });

    // Production only: `next dev` serves a CSP that allows eval and the dev server evaluates code itself, so
    // the page could not tell a blocked probe from the framework's own use.
    test('builds the form schema without a blocked eval under the production CSP', async ({
        page
    }) => {
        test.skip(
            !process.env.PLAYWRIGHT_PROD_SERVER,
            'the production CSP (no unsafe-eval) is served by `next start` only'
        );

        await page.addInitScript(() => {
            const events: string[] = [];
            Object.assign(window, { cspBlockedUris: events });
            document.addEventListener('securitypolicyviolation', (event) => {
                events.push(`${event.effectiveDirective} ${event.blockedURI}`);
            });
        });
        await page.goto('/en/example-form');

        // React puts its fiber key on a DOM node once it hydrates it; the empty submit then proves the
        // schema was built and the resolver runs.
        const submit = page.getByRole('button', { name: /send|submit/i });
        await expect(submit).toBeVisible();
        await page.waitForFunction(
            (element) => Object.keys(element).some((key) => key.startsWith('__reactFiber')),
            await submit.elementHandle()
        );
        await submit.click();
        await expect(page.locator('#name-error')).toBeVisible();

        const blocked = await page.evaluate(
            () => Reflect.get(window, 'cspBlockedUris') as string[]
        );
        expect(blocked.filter((entry) => entry.endsWith(' eval'))).toEqual([]);
    });
});

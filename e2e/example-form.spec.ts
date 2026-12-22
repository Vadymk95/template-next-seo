import { expect, test, type Locator, type Page } from '@playwright/test';

import { expectNoSevereA11yViolations } from '@/e2e/support/a11y';

// React puts its fiber key on a DOM node once it hydrates it; a click before that submits nothing.
const hydratedSubmit = async (page: Page): Promise<Locator> => {
    const submit = page.getByRole('button', { name: /send|submit/i });
    await expect(submit).toBeVisible();
    await page.waitForFunction(
        (element) => Object.keys(element).some((key) => key.startsWith('__reactFiber')),
        await submit.elementHandle()
    );
    return submit;
};

test.describe('Example form page', () => {
    test('a submitted form shows the saved value', async ({ page }) => {
        await page.goto('/en/example-form');
        const submit = await hydratedSubmit(page);

        await page.getByLabel(/name/i).fill('Ada King');
        await page.getByLabel(/email/i).fill('ada@example.com');
        await submit.click();

        await expect(page.getByRole('status')).toBeVisible();
        await expect(page.getByLabel(/name/i)).toHaveValue('Ada King');
        await expect(page.getByLabel(/email/i)).toHaveValue('ada@example.com');
    });

    // The production CSP has no `unsafe-eval`: a zod that probes for `new Function` is a blocked eval
    // here, and the empty submit is what runs the resolver.
    test('builds the form schema without a blocked eval under the production CSP', async ({
        page
    }) => {
        await page.addInitScript(() => {
            const events: string[] = [];
            Object.assign(window, { cspBlockedUris: events });
            document.addEventListener('securitypolicyviolation', (event) => {
                events.push(`${event.effectiveDirective} ${event.blockedURI}`);
            });
        });
        await page.goto('/en/example-form');
        await (await hydratedSubmit(page)).click();
        await expect(page.locator('#name-error')).toBeVisible();

        const blocked = await page.evaluate(
            () => Reflect.get(window, 'cspBlockedUris') as string[]
        );
        expect(blocked.filter((entry) => entry.endsWith(' eval'))).toEqual([]);
    });

    // The validation error is the one place the destructive colour is text. The document is always
    // dark; the light tokens still ship, so scan them too.
    test('the validation error is readable in both themes', async ({ page }) => {
        await page.goto('/en/example-form');
        await (await hydratedSubmit(page)).click();
        await expect(page.locator('#name-error')).toBeVisible();

        await expectNoSevereA11yViolations(page);
        // Reduced motion: no scan lands in the middle of a colour transition.
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.evaluate(() => {
            document.documentElement.classList.remove('dark');
        });
        await page.waitForFunction(() => document.getAnimations().length === 0);
        await expectNoSevereA11yViolations(page);
    });
});

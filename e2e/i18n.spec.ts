import { expect, test } from '@playwright/test';

import { ROUTES } from '@/app/sitemap';
import { routing } from '@/i18n/routing';

const escapeRegExp = (text: string): string => text.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&');

test.describe('i18n SSR routing', () => {
    test('unprefixed root redirects to default locale', async ({ request }) => {
        const response = await request.get('/', { maxRedirects: 0 });
        expect(response.status()).toBe(307);
        expect(response.headers().location).toMatch(/\/en$/);
    });

    test('a localized page and an unknown path both carry the html lang', async ({ page }) => {
        await page.goto('/en');
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        await page.goto('/en/no-such-page');
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    });

    // Routes and locales come from the code that builds the sitemap, so a route the XML leaves out fails.
    test('sitemap.xml emits xhtml:link hreflang entries per route', async ({ request }) => {
        const response = await request.get('/sitemap.xml');
        expect(response.status()).toBe(200);
        const body = await response.text();
        expect(body).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
        for (const locale of routing.locales) {
            for (const { path } of ROUTES) {
                // The closing quote after the path keeps `/en` from matching `/en/example-form`.
                const href = `/${locale}${path}`;
                expect(body, href).toMatch(
                    new RegExp(
                        `<xhtml:link[^/]*rel="alternate"[^/]*hreflang="${locale}"[^/]*href="[^"]+${escapeRegExp(href)}"`
                    )
                );
            }
        }
        // One alternate per locale for every URL: a missing or an extra entry changes the count.
        const alternates = body.match(/<xhtml:link /g) ?? [];
        expect(alternates).toHaveLength(ROUTES.length * routing.locales.length ** 2);
    });
});

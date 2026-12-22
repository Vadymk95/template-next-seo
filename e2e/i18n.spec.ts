import { expect, test } from '@playwright/test';

import { hasSeveralLocales, routing } from '@/i18n/routing';

// `app/sitemap.test.ts` keeps `ROUTES` equal to the pages on disk; this file cannot import `app/sitemap.ts`,
// whose `getPathname` loads `next/navigation` in a way the Playwright runner cannot resolve.
const PATHS = ['', '/example-form'];

const escapeRegExp = (text: string): string => text.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&');

test.describe('i18n SSR routing', () => {
    test('the default language lives at the root, and its prefixed address goes there', async ({
        request
    }) => {
        expect((await request.get('/', { maxRedirects: 0 })).status()).toBe(200);

        const prefixed = await request.get(`/${routing.defaultLocale}`, { maxRedirects: 0 });
        expect(prefixed.status()).toBe(307);
        expect(new URL(prefixed.headers().location ?? '', 'http://localhost').pathname).toBe('/');
    });

    test('a localized page and an unknown path both carry the html lang', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        await page.goto('/no-such-page');
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    });

    // The first HTML of an unknown address, read without a script: a crawler and a screen reader's
    // first pass see this document, not the one the browser draws later.
    for (const path of ['/no-such-page', `/${routing.defaultLocale}/no-such-page`, '/a/b/c.txt']) {
        test(`the raw answer for ${path} is a 404 document with a language, one h1 and noindex`, async ({
            request
        }) => {
            const response = await request.get(path);
            const html = await response.text();
            expect(response.status()).toBe(404);
            expect(html).toMatch(new RegExp(`<html[^>]*\\slang="${routing.defaultLocale}"`));
            expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
            const robots = html.match(/<meta name="robots"[^>]*>/g) ?? [];
            expect(robots).toHaveLength(1);
            expect(robots[0]).toContain('noindex');
        });
    }

    // Every page, in every language, is in the XML.
    test('sitemap.xml lists every route once per language, with hreflang only for several', async ({
        request
    }) => {
        const response = await request.get('/sitemap.xml');
        expect(response.status()).toBe(200);
        const body = await response.text();
        for (const locale of routing.locales) {
            for (const path of PATHS) {
                // The default language has no prefix. The closing tag keeps `/` from matching `/example-form`.
                const pathname =
                    `${locale === routing.defaultLocale ? '' : `/${locale}`}${path}` || '/';
                expect(body, pathname).toMatch(
                    new RegExp(`<loc>[^<]+${escapeRegExp(pathname)}</loc>`)
                );
            }
        }
        const alternates = body.match(/<xhtml:link /g) ?? [];
        expect(alternates).toHaveLength(
            hasSeveralLocales ? PATHS.length * routing.locales.length ** 2 : 0
        );
    });
});

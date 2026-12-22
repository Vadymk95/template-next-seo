import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import messages from '@/messages/en.json';

import { buildPageMetadata } from './pageMetadata';

/*
 * `next-intl/server` reads the request context Next.js builds per render; vitest has none. The subject
 * is the metadata contract, so the translator is replaced with the same messages the app uses.
 */
vi.mock('next-intl/server', () => ({
    getTranslations: ({ namespace }: { namespace: string }) =>
        Promise.resolve((key: string): string => {
            const [, name] = namespace.split('.');
            const section = messages.meta[name as keyof typeof messages.meta] as Record<
                string,
                string
            >;
            return section[key] ?? key;
        })
}));

const form = { locale: 'en', page: 'exampleForm', path: '/example-form' } as const;
const home = { locale: 'en', page: 'home', path: '' } as const;

describe('buildPageMetadata', () => {
    // The default language has no prefix (`localePrefix: 'as-needed'`), and one language has no hreflang.
    it('points the canonical at the unprefixed page path and states no hreflang for one language', async () => {
        const metadata = await buildPageMetadata(form);

        expect(metadata.alternates?.canonical).toBe('/example-form');
        expect(metadata.alternates?.languages).toBeUndefined();
        expect((await buildPageMetadata(home)).alternates?.canonical).toBe('/');
    });

    // The locale layout owns `title.template`, and Next applies a template to the segments below the
    // one that defines it, never to that segment's own page. The page at the locale root is that
    // page, so it states the whole title; a page below it stays bare for the template to wrap.
    it('states the title of the locale root page in full and leaves a child page bare', async () => {
        expect((await buildPageMetadata(home)).title).toEqual({
            absolute: messages.meta.root.titleTemplate.replace('%s', messages.meta.home.title)
        });
        expect((await buildPageMetadata(form)).title).toBe(messages.meta.exampleForm.title);
    });

    // Next merges metadata one key deep: a page that exports `openGraph` replaces the layout's whole
    // object, so each page states its own preview and carries what the layout would have given.
    it('gives the page its own Open Graph preview, not the site-wide one', async () => {
        const metadata = await buildPageMetadata(form);

        expect(metadata.openGraph).toMatchObject({
            type: 'website',
            locale: 'en',
            siteName: messages.meta.root.siteName,
            title: messages.meta.exampleForm.title,
            description: messages.meta.exampleForm.description,
            url: '/example-form'
        });
        expect(metadata.openGraph).not.toMatchObject({ title: messages.meta.root.titleDefault });
    });
});

describe('pages that state their own social preview', () => {
    // Next attaches an `opengraph-image` file to the segment that holds it, and a page's `openGraph`
    // replaces the layout's whole object, image included. A page built with `buildPageMetadata` that
    // has no image file beside it therefore shares a preview with a title and no picture.
    const appDir = path.resolve(process.cwd(), 'app');
    const pages = readdirSync(appDir, { recursive: true, encoding: 'utf8' })
        .filter((file) => path.basename(file) === 'page.tsx')
        .filter((file) =>
            readFileSync(path.join(appDir, file), 'utf8').includes('buildPageMetadata(')
        );

    it('finds the pages that use the helper', () => {
        expect(pages.length).toBeGreaterThan(0);
    });

    it.each(pages)('has an opengraph-image beside %s', (page) => {
        const folder = path.join(appDir, path.dirname(page));

        expect(existsSync(path.join(folder, 'opengraph-image.tsx'))).toBe(true);
    });
});

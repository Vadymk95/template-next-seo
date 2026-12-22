import { describe, expect, it, vi } from 'vitest';

import messages from '@/messages/en.json';

import LocaleLayout, { generateMetadata, generateStaticParams } from './layout';

// The root layout is called, not rendered (jsdom refuses an `<html>` inside a `<div>`); the font
// loader, `next-intl/server` and the next-intl navigation in Header and Footer get stand-ins.
vi.mock('next/font/google', () => ({ Inter: () => ({ variable: 'font-inter-variable' }) }));

vi.mock('next-intl/server', () => ({
    getMessages: () => Promise.resolve(messages),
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

vi.mock('@/shared/ui/Header', () => ({ Header: (): null => null }));
vi.mock('@/shared/ui/Footer', () => ({ Footer: (): null => null }));

vi.mock('@/i18n/routing', () => ({
    routing: { locales: ['en', 'de'], defaultLocale: 'en' }
}));

const notFound = { digest: expect.stringContaining('404') as unknown };

describe('locale layout as the root layout', () => {
    it('answers 404 for a locale the routing does not serve', async () => {
        const params = Promise.resolve({ locale: 'xx' });

        await expect(LocaleLayout({ children: null, params })).rejects.toMatchObject(notFound);
        await expect(generateMetadata({ params })).rejects.toMatchObject(notFound);
    });

    it('lists one static entry per locale the routing declares', () => {
        expect(generateStaticParams()).toEqual([{ locale: 'en' }, { locale: 'de' }]);
    });

    // The pages below the locale segment inherit this template; Next never applies it to the page of
    // the segment that defines it, which is why the home page states its own full title.
    it('defines the title default and the template the pages below inherit', async () => {
        const { title } = await generateMetadata({ params: Promise.resolve({ locale: 'en' }) });

        expect(title).toEqual({
            default: messages.meta.root.titleDefault,
            template: messages.meta.root.titleTemplate
        });
        expect(messages.meta.root.titleTemplate).toContain('%s');
    });
});

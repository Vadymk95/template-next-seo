import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
    locales: ['en'] as const,
    defaultLocale: 'en',
    // The default language lives at `/`, a second one gets its prefix: a site that starts with one
    // language moves no address when it adds another.
    localePrefix: 'as-needed'
});

/** hreflang says something only with several languages. Widened, so it is not a compile-time constant. */
export const hasSeveralLocales = (routing.locales as readonly string[]).length > 1;

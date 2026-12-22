import type { MetadataRoute } from 'next';

import { getPathname } from '@/i18n/navigation';
import { hasSeveralLocales, routing } from '@/i18n/routing';
import { getAppBaseUrl } from '@/shared/lib/env';

export const ROUTES = [{ path: '' }, { path: '/example-form' }];

const sitemap = (): MetadataRoute.Sitemap => {
    const base = getAppBaseUrl();

    return ROUTES.flatMap(({ path }) => {
        const urlOf = (locale: (typeof routing.locales)[number]): string =>
            `${base}${getPathname({ locale, href: path || '/' })}`;
        // hreflang only says something while there is more than one language.
        const alternates = hasSeveralLocales
            ? {
                  alternates: {
                      languages: Object.fromEntries(
                          routing.locales.map((locale) => [locale, urlOf(locale)])
                      )
                  }
              }
            : {};

        return routing.locales.map((locale) => ({ url: urlOf(locale), ...alternates }));
    });
};

export default sitemap;

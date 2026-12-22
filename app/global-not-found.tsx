import type { Metadata } from 'next';
import { getMessages, getTranslations } from 'next-intl/server';
import type { ReactElement } from 'react';

import '@/app/globals.css';
import { routing } from '@/i18n/routing';
import { NotFoundContent } from '@/shared/ui/NotFoundContent';
import { RootDocument } from '@/shared/ui/RootDocument';

// An address no route matches never reaches the locale layout, so this file draws the whole document.
// No locale reaches it (root params are not readable here), so it answers in the default language.
const locale = routing.defaultLocale;

export const generateMetadata = async (): Promise<Metadata> => {
    const t = await getTranslations({ locale, namespace: 'errors.page' });
    return { title: t('404') };
};

const GlobalNotFound = async (): Promise<ReactElement> => {
    const [messages, tCommon, tErrors] = await Promise.all([
        getMessages({ locale }),
        getTranslations({ locale, namespace: 'common' }),
        getTranslations({ locale, namespace: 'errors' })
    ]);

    return (
        <RootDocument locale={locale} messages={messages}>
            <NotFoundContent
                title={tErrors('page.404')}
                message={tErrors('page.notFound')}
                homeLabel={tCommon('button.goBackHome')}
            />
        </RootDocument>
    );
};

export default GlobalNotFound;

import { type Locale, NextIntlClientProvider } from 'next-intl';
import type { ReactElement, ReactNode } from 'react';

import { ROOT_HTML_CLASS } from '@/shared/lib/fonts';
import { Footer } from '@/shared/ui/Footer';
import { Header } from '@/shared/ui/Header';

interface RootDocumentProps {
    locale: Locale;
    messages: Record<string, unknown>;
    children: ReactNode;
}

// The whole document of a page: the locale layout and `app/global-not-found.tsx` both draw it, so an
// unknown address looks like the rest of the site.
export const RootDocument = ({ locale, messages, children }: RootDocumentProps): ReactElement => (
    <html lang={locale} className={ROOT_HTML_CLASS} suppressHydrationWarning>
        <body>
            <NextIntlClientProvider locale={locale} messages={messages}>
                <div className="flex min-h-screen flex-col">
                    <Header />
                    <main className="flex-1">{children}</main>
                    <Footer />
                </div>
            </NextIntlClientProvider>
        </body>
    </html>
);

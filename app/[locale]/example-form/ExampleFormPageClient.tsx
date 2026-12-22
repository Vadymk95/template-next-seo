'use client';

import { useTranslations } from 'next-intl';
import type { ReactElement } from 'react';

import { ExampleForm } from '@/features/example-form/ExampleForm';

export const ExampleFormPageClient = (): ReactElement => {
    const t = useTranslations('common');

    return (
        <div className="container px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl">
                <h1 className="mb-6 text-3xl font-bold">{t('page.exampleForm.title')}</h1>
                <p className="mb-8 text-muted-foreground">{t('page.exampleForm.description')}</p>
                <ExampleForm />
            </div>
        </div>
    );
};

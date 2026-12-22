import { useTranslations } from 'next-intl';
import type { ReactElement } from 'react';

import { NotFoundContent } from '@/shared/ui/NotFoundContent';

const NotFound = (): ReactElement => {
    const tCommon = useTranslations('common');
    const tErrors = useTranslations('errors');

    return (
        <NotFoundContent
            title={tErrors('page.404')}
            message={tErrors('page.notFound')}
            homeLabel={tCommon('button.goBackHome')}
        />
    );
};

export default NotFound;

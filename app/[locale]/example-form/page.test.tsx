import { describe, expect, it } from 'vitest';

import ExampleFormPage, { generateMetadata, revalidate } from './page';

const notFound = { digest: expect.stringContaining('404') as unknown };

describe('example form page entry', () => {
    it('revalidates every 30 minutes', () => {
        expect(revalidate).toBe(1800);
    });

    it('answers 404 for a locale the routing does not serve', async () => {
        const params = Promise.resolve({ locale: 'xx' });

        await expect(generateMetadata({ params })).rejects.toMatchObject(notFound);
        await expect(ExampleFormPage({ params })).rejects.toMatchObject(notFound);
    });
});

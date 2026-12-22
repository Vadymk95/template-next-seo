import { describe, expect, it } from 'vitest';

import HomePage, { generateMetadata, revalidate } from './page';

const notFound = { digest: expect.stringContaining('404') as unknown };

describe('home page entry', () => {
    // ISR: the cached HTML is why the document CSP allows inline script (see `next.config.ts`).
    it('revalidates every hour', () => {
        expect(revalidate).toBe(3600);
    });

    it('answers 404 for a locale the routing does not serve', async () => {
        const params = Promise.resolve({ locale: 'xx' });

        await expect(generateMetadata({ params })).rejects.toMatchObject(notFound);
        await expect(HomePage({ params })).rejects.toMatchObject(notFound);
    });
});

import { afterEach, describe, expect, it, vi } from 'vitest';

import { getAppBaseUrl, getPublicEnv } from './env';

describe('getPublicEnv', () => {
    const original = process.env.NEXT_PUBLIC_APP_URL;

    afterEach(() => {
        if (original === undefined) {
            delete process.env.NEXT_PUBLIC_APP_URL;
        } else {
            process.env.NEXT_PUBLIC_APP_URL = original;
        }
    });

    it('defaults when NEXT_PUBLIC_APP_URL is unset', () => {
        delete process.env.NEXT_PUBLIC_APP_URL;
        expect(getPublicEnv().NEXT_PUBLIC_APP_URL).toBe('http://localhost:3000');
    });

    it('accepts a valid explicit URL', () => {
        process.env.NEXT_PUBLIC_APP_URL = 'https://example.com';
        expect(getPublicEnv().NEXT_PUBLIC_APP_URL).toBe('https://example.com');
    });
});

describe('getPublicEnv in production', () => {
    // The schema branches on NODE_ENV at import time, so each case re-imports the module under a stubbed env.
    async function loadProductionEnv(
        appUrl: string | undefined
    ): Promise<{ getPublicEnv: typeof getPublicEnv }> {
        vi.resetModules();
        vi.stubEnv('NODE_ENV', 'production');
        vi.stubEnv('NEXT_PUBLIC_APP_URL', appUrl);
        return import('./env');
    }

    afterEach(() => {
        vi.unstubAllEnvs();
        vi.resetModules();
    });

    it('requires NEXT_PUBLIC_APP_URL', async () => {
        const { getPublicEnv: getProductionEnv } = await loadProductionEnv(undefined);
        expect(() => getProductionEnv()).toThrow(/^NEXT_PUBLIC_APP_URL is required in production/);
    });

    it('rejects a localhost origin', async () => {
        const { getPublicEnv: getProductionEnv } = await loadProductionEnv('http://localhost:3000');
        expect(() => getProductionEnv()).toThrow(/^NEXT_PUBLIC_APP_URL must not be localhost/);
    });

    it('accepts a public origin', async () => {
        const { getPublicEnv: getProductionEnv } = await loadProductionEnv('https://example.com');
        expect(getProductionEnv().NEXT_PUBLIC_APP_URL).toBe('https://example.com');
    });
});

describe('getAppBaseUrl', () => {
    const original = process.env.NEXT_PUBLIC_APP_URL;

    afterEach(() => {
        if (original === undefined) {
            delete process.env.NEXT_PUBLIC_APP_URL;
        } else {
            process.env.NEXT_PUBLIC_APP_URL = original;
        }
    });

    it('strips a trailing slash from the configured base URL', () => {
        process.env.NEXT_PUBLIC_APP_URL = 'https://example.com/';
        expect(getAppBaseUrl()).toBe('https://example.com');
    });
});

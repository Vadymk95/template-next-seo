import { afterEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import { getRateLimitKey } from './middlewareRequest';

const requestWith = (init: Record<string, string>): { headers: Headers } => ({
    headers: new Headers(init)
});

describe('getRateLimitKey', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('has no key without a trusted header, whatever the client sends', () => {
        vi.stubEnv('TRUSTED_IP_HEADER', undefined);
        vi.stubEnv('VERCEL', undefined);

        expect(
            getRateLimitKey(
                requestWith({ 'x-forwarded-for': '203.0.113.9', 'user-agent': 'one-browser' })
            )
        ).toBeNull();
    });

    it('reads the header TRUSTED_IP_HEADER names and nothing else', () => {
        vi.stubEnv('TRUSTED_IP_HEADER', 'CF-Connecting-IP');

        expect(
            getRateLimitKey(
                requestWith({
                    'cf-connecting-ip': '203.0.113.9',
                    'x-forwarded-for': '198.51.100.1',
                    'x-real-ip': '198.51.100.2'
                })
            )
        ).toBe('203.0.113.9');
    });

    it('takes the first entry when the host sends a list', () => {
        vi.stubEnv('TRUSTED_IP_HEADER', 'x-real-ip');

        expect(getRateLimitKey(requestWith({ 'x-real-ip': '203.0.113.9, 198.51.100.1' }))).toBe(
            '203.0.113.9'
        );
    });

    it('has no key when the named header is missing or empty', () => {
        vi.stubEnv('TRUSTED_IP_HEADER', 'x-real-ip');

        expect(getRateLimitKey(requestWith({}))).toBeNull();
        expect(getRateLimitKey(requestWith({ 'x-real-ip': ' ' }))).toBeNull();
    });

    it('trusts x-vercel-forwarded-for by itself on Vercel', () => {
        vi.stubEnv('TRUSTED_IP_HEADER', undefined);
        vi.stubEnv('VERCEL', '1');

        expect(
            getRateLimitKey(
                requestWith({
                    'x-vercel-forwarded-for': '203.0.113.9',
                    'x-forwarded-for': '198.51.100.1'
                })
            )
        ).toBe('203.0.113.9');
    });
});

describe('the warning for a host with no trusted header', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.restoreAllMocks();
    });

    // The "once" flag is module state: a fresh module is the only way to see the first call.
    const keyInFreshModule = async (nodeEnv: string): Promise<MockInstance> => {
        vi.resetModules();
        vi.stubEnv('NODE_ENV', nodeEnv);
        vi.stubEnv('TRUSTED_IP_HEADER', undefined);
        vi.stubEnv('VERCEL', undefined);
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const fresh = await import('./middlewareRequest');
        fresh.getRateLimitKey(requestWith({}));
        fresh.getRateLimitKey(requestWith({}));
        return warn;
    };

    it('warns once in production and names the variable', async () => {
        const warn = await keyInFreshModule('production');

        expect(warn).toHaveBeenCalledTimes(1);
        expect(String(warn.mock.calls[0]?.[0])).toContain('TRUSTED_IP_HEADER');
    });

    it('stays quiet outside production', async () => {
        const warn = await keyInFreshModule('development');

        expect(warn).not.toHaveBeenCalled();
    });

    // A typo in the name, or a host that does not send the header, limits nothing: that is the same
    // silent state, so it gets the same single warning, with the name in it.
    it('warns once, naming the header, when the named header is not on the request', async () => {
        vi.resetModules();
        vi.stubEnv('NODE_ENV', 'production');
        vi.stubEnv('TRUSTED_IP_HEADER', 'x-real-ipp');
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const fresh = await import('./middlewareRequest');

        expect(fresh.getRateLimitKey(requestWith({ 'x-real-ip': '203.0.113.9' }))).toBeNull();
        expect(fresh.getRateLimitKey(requestWith({}))).toBeNull();

        expect(warn).toHaveBeenCalledTimes(1);
        expect(String(warn.mock.calls[0]?.[0])).toContain('x-real-ipp');
    });

    it('stays quiet while the named header arrives', async () => {
        vi.resetModules();
        vi.stubEnv('NODE_ENV', 'production');
        vi.stubEnv('TRUSTED_IP_HEADER', 'x-real-ip');
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const fresh = await import('./middlewareRequest');

        fresh.getRateLimitKey(requestWith({ 'x-real-ip': '203.0.113.9' }));

        expect(warn).not.toHaveBeenCalled();
    });
});

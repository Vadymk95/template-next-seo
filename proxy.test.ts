import { getIsPossibleServerAction } from 'next/dist/server/lib/server-action-request-meta';
import { unstable_doesMiddlewareMatch as doesProxyMatch } from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next-intl/middleware', async () => {
    const { NextResponse } = await import('next/server');
    return { default: () => () => NextResponse.next() };
});

import { config, proxy } from './proxy';

const PAGE_URL = 'http://localhost:3000/example-form';
const API_URL = 'http://localhost:3000/api/health';
const URL_ENCODED = 'application/x-www-form-urlencoded';
const MULTIPART = 'multipart/form-data; boundary=----proxy-test';
const WINDOW_LIMIT = 100;

/* The window lives in module state: every test names addresses of its own. */
let nextAddress = 0;
const freshAddress = (): string => {
    nextAddress += 1;
    return `203.0.113.${String(nextAddress)}`;
};

const buildRequest = (method: string, url: string, headers: Record<string, string> = {}) =>
    new NextRequest(url, { method, headers: { 'user-agent': 'proxy-test', ...headers } });

/* Sends one request more than the window allows and says whether the proxy ever answered 429. */
const isRateLimited = (request: () => NextRequest): boolean => {
    for (let i = 0; i <= WINDOW_LIMIT; i++) {
        if (proxy(request()).status === 429) {
            return true;
        }
    }
    return false;
};

/* Requests to a document route, and whether Next runs each one as a Server Action. */
const PAGE_REQUESTS: [
    name: string,
    method: string,
    headers: Record<string, string>,
    run: boolean
][] = [
    ['a POST carrying next-action', 'POST', { 'next-action': 'abc123' }, true],
    ['a POST with an empty next-action header', 'POST', { 'next-action': '' }, true],
    ['a header-less multipart POST', 'POST', { 'content-type': MULTIPART }, true],
    ['a header-less urlencoded POST', 'POST', { 'content-type': URL_ENCODED }, true],
    ['a JSON POST', 'POST', { 'content-type': 'application/json' }, false],
    ['a plain-text POST', 'POST', { 'content-type': 'text/plain' }, false],
    ['a POST without a content type', 'POST', {}, false],
    [
        'a urlencoded POST with a charset parameter',
        'POST',
        { 'content-type': `${URL_ENCODED}; charset=UTF-8` },
        false
    ],
    ['a GET', 'GET', {}, false],
    ['a GET carrying next-action', 'GET', { 'next-action': 'abc123' }, false],
    ['a multipart GET', 'GET', { 'content-type': MULTIPART }, false],
    ['a urlencoded PUT', 'PUT', { 'content-type': URL_ENCODED }, false]
];

describe('proxy', () => {
    beforeEach(() => {
        vi.stubEnv('TRUSTED_IP_HEADER', 'x-real-ip');
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('answers 429 after the window, with a JSON body', async () => {
        const address = freshAddress();
        const mk = () => buildRequest('GET', API_URL, { 'x-real-ip': address });
        for (let i = 0; i < WINDOW_LIMIT; i++) {
            expect(proxy(mk()).status).not.toBe(429);
        }

        const blocked = proxy(mk());

        expect(blocked.status).toBe(429);
        await expect(blocked.json()).resolves.toEqual({ error: 'Too many requests' });
    });

    it('keeps two addresses in two buckets', () => {
        const first = freshAddress();
        const second = freshAddress();
        expect(isRateLimited(() => buildRequest('GET', API_URL, { 'x-real-ip': first }))).toBe(
            true
        );

        const res = proxy(buildRequest('GET', API_URL, { 'x-real-ip': second }));

        expect(res.status).not.toBe(429);
    });

    it('ignores a forged x-forwarded-for: one trusted address is one bucket', () => {
        const address = freshAddress();
        let forged = 0;

        const limited = isRateLimited(() => {
            forged += 1;
            return buildRequest('GET', API_URL, {
                'x-real-ip': address,
                'x-forwarded-for': `198.51.100.${String(forged)}`
            });
        });

        expect(limited).toBe(true);
    });

    it('limits an API path that looks like an asset', () => {
        const address = freshAddress();

        const limited = isRateLimited(() =>
            buildRequest('GET', 'http://localhost:3000/api/export.svg', { 'x-real-ip': address })
        );

        expect(limited).toBe(true);
    });

    describe('with no trusted header', () => {
        beforeEach(() => {
            vi.stubEnv('TRUSTED_IP_HEADER', undefined);
            vi.stubEnv('VERCEL', undefined);
        });

        it('does not let visitors with one browser block each other', () => {
            const limited = isRateLimited(() =>
                buildRequest('GET', API_URL, { 'user-agent': 'the-same-browser/1.0' })
            );

            expect(limited).toBe(false);
        });

        it('gives a forged x-forwarded-for no bucket either', () => {
            const limited = isRateLimited(() =>
                buildRequest('GET', API_URL, { 'x-forwarded-for': '198.51.100.77' })
            );

            expect(limited).toBe(false);
        });
    });

    describe('Server Action rate limit', () => {
        it.each(PAGE_REQUESTS)('for %s to a page', (_name, method, headers, run) => {
            const address = freshAddress();

            expect(
                isRateLimited(() =>
                    buildRequest(method, PAGE_URL, { ...headers, 'x-real-ip': address })
                )
            ).toBe(run);
        });

        it.each(PAGE_REQUESTS)('agrees with Next on %s to a page', (_name, method, headers) => {
            const address = freshAddress();
            const mk = () => buildRequest(method, PAGE_URL, { ...headers, 'x-real-ip': address });

            expect(isRateLimited(mk)).toBe(getIsPossibleServerAction(mk()));
        });

        it.each([
            ['a JSON POST', 'POST', { 'content-type': 'application/json' }],
            ['a GET', 'GET', {}]
        ])('still limits %s to an API route', (_name, method, headers) => {
            const address = freshAddress();

            expect(
                isRateLimited(() =>
                    buildRequest(method, API_URL, { ...headers, 'x-real-ip': address })
                )
            ).toBe(true);
        });
    });

    describe('matcher', () => {
        it.each([
            ['an API route', '/api/health', true],
            ['the home page', '/', true],
            ['a page', '/example-form', true],
            ['a localized page', '/en/example-form', true],
            ['an internal Next route', '/_next/image', false],
            ['a build asset', '/_next/static/chunks/main.js', false],
            ['a file with an extension', '/robots.txt', false]
        ])('%s (%s): matches is %s', (_name, url, expected) => {
            expect(doesProxyMatch({ config, url })).toBe(expected);
        });
    });
});

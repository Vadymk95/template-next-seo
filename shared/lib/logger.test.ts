import { afterEach, describe, expect, it, vi } from 'vitest';

import { logger } from './logger';

/* Silences every console method the logger could write through and returns the spies by name. */
const spyOnConsole = () => ({
    log: vi.spyOn(console, 'log').mockImplementation(() => undefined),
    debug: vi.spyOn(console, 'debug').mockImplementation(() => undefined),
    info: vi.spyOn(console, 'info').mockImplementation(() => undefined),
    warn: vi.spyOn(console, 'warn').mockImplementation(() => undefined),
    error: vi.spyOn(console, 'error').mockImplementation(() => undefined)
});

/* The names of the console methods that received at least one call. */
const writtenThrough = (spies: ReturnType<typeof spyOnConsole>): string[] =>
    Object.entries(spies)
        .filter(([, spy]) => spy.mock.calls.length > 0)
        .map(([method]) => method);

type RemoveConsole = boolean | { exclude?: string[] } | undefined;

/* `compiler.removeConsole`: `true` strips every console method, an object strips all but `exclude`. */
const isStripped = (method: string, removeConsole: RemoveConsole): boolean =>
    removeConsole === true ||
    (typeof removeConsole === 'object' && !(removeConsole.exclude ?? []).includes(method));

/* The option is evaluated when `next.config.ts` loads, so each environment needs a fresh import. */
const loadRemoveConsole = async (nodeEnv: 'production' | 'development'): Promise<RemoveConsole> => {
    vi.stubEnv('NODE_ENV', nodeEnv);
    vi.resetModules();
    const { default: nextConfig } = await import('@/next.config');
    return nextConfig.compiler?.removeConsole;
};

const LEVELS = ['debug', 'info', 'warn', 'error'] as const;

const productionWrites: [level: 'info' | 'warn' | 'error', write: () => void][] = [
    [
        'info',
        () => {
            logger.info('hello', { requestId: 'r1' });
        }
    ],
    [
        'warn',
        () => {
            logger.warn('hello', { requestId: 'r1' });
        }
    ],
    [
        'error',
        () => {
            logger.error('hello', undefined, { requestId: 'r1' });
        }
    ]
];

describe('logger', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it.each(productionWrites)(
        'writes %s in production as one JSON line through the console method of the same name',
        (level, write) => {
            vi.stubEnv('NODE_ENV', 'production');
            // Vitest runs under jsdom, where `window` exists; the server has none.
            vi.stubGlobal('window', undefined);
            const spies = spyOnConsole();

            write();

            expect(writtenThrough(spies)).toEqual([level]);
            expect(JSON.parse(String(spies[level].mock.calls[0]?.[0]))).toEqual({
                level,
                message: 'hello',
                timestamp: expect.any(String),
                context: { requestId: 'r1' }
            });
        }
    );

    describe('against the compiler.removeConsole option of next.config.ts', () => {
        it('is not stripped from a production build', async () => {
            const removeConsole = await loadRemoveConsole('production');
            // Info is written on the server only, so the server is the case the list has to cover.
            vi.stubGlobal('window', undefined);
            const spies = spyOnConsole();

            for (const level of LEVELS) {
                logger[level]('probe');
            }

            const used = writtenThrough(spies);
            const stripped = used.filter((method) => isStripped(method, removeConsole));
            expect(used, 'the logger wrote nothing in production').not.toEqual([]);
            expect(
                stripped,
                `a production build strips console.${stripped.join(', console.')}, which the logger writes through`
            ).toEqual([]);
        });
    });
});

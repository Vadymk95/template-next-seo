import { beforeEach, describe, expect, it } from 'vitest';

import { checkRateLimit, pruneAndCapRateLimitMap, type RateLimitRecord } from './rateLimitCore';

const WINDOW_MS = 60_000;

describe('pruneAndCapRateLimitMap', () => {
    let map: Map<string, RateLimitRecord>;

    beforeEach(() => {
        map = new Map();
    });

    it('removes every expired record and keeps every live one', () => {
        map.set('expired-a', { count: 1, resetTime: 100 });
        map.set('live-a', { count: 2, resetTime: 500 });
        map.set('expired-b', { count: 3, resetTime: 149 });
        map.set('live-b', { count: 4, resetTime: 151 });

        pruneAndCapRateLimitMap(map, 150);

        expect([...map.keys()].sort()).toEqual(['live-a', 'live-b']);
        expect(map.get('live-a')).toEqual({ count: 2, resetTime: 500 });
        expect(map.get('live-b')).toEqual({ count: 4, resetTime: 151 });
    });

    it('evicts exactly the overflow, oldest window first, whatever the insertion order', () => {
        // Inserted newest-first, so the eviction order can only come from sorting by resetTime.
        map.set('t5', { count: 1, resetTime: 5_000 });
        map.set('t4', { count: 1, resetTime: 4_000 });
        map.set('t3', { count: 1, resetTime: 3_000 });
        map.set('t2', { count: 1, resetTime: 2_000 });
        map.set('t1', { count: 1, resetTime: 1_000 });

        pruneAndCapRateLimitMap(map, 0, 3);

        expect([...map.keys()].sort()).toEqual(['t3', 't4', 't5']);
    });
});

describe('checkRateLimit', () => {
    let map: Map<string, RateLimitRecord>;

    beforeEach(() => {
        map = new Map();
    });

    it('opens a window, counts each allowed request and refuses the one after maxRequests', () => {
        expect(checkRateLimit(map, 'ip', 5_000, { windowMs: WINDOW_MS, maxRequests: 3 })).toBe(
            true
        );
        expect(map.get('ip')).toEqual({ count: 1, resetTime: 5_000 + WINDOW_MS });
        expect(checkRateLimit(map, 'ip', 5_001, { windowMs: WINDOW_MS, maxRequests: 3 })).toBe(
            true
        );
        expect(map.get('ip')?.count).toBe(2);
        expect(checkRateLimit(map, 'ip', 5_002, { windowMs: WINDOW_MS, maxRequests: 3 })).toBe(
            true
        );
        expect(map.get('ip')?.count).toBe(3);

        expect(checkRateLimit(map, 'ip', 5_003, { windowMs: WINDOW_MS, maxRequests: 3 })).toBe(
            false
        );
        expect(checkRateLimit(map, 'ip', 5_004, { windowMs: WINDOW_MS, maxRequests: 3 })).toBe(
            false
        );
    });

    it('does not count or extend the window on a refused request', () => {
        checkRateLimit(map, 'ip', 1_000, { windowMs: WINDOW_MS, maxRequests: 1 });

        expect(checkRateLimit(map, 'ip', 30_000, { windowMs: WINDOW_MS, maxRequests: 1 })).toBe(
            false
        );

        expect(map.get('ip')).toEqual({ count: 1, resetTime: 1_000 + WINDOW_MS });
    });

    it('still belongs to the same window at resetTime and opens a fresh one just after it', () => {
        const t0 = 10_000;
        expect(checkRateLimit(map, 'ip', t0, { windowMs: 1_000, maxRequests: 1 })).toBe(true);

        expect(checkRateLimit(map, 'ip', t0 + 1_000, { windowMs: 1_000, maxRequests: 1 })).toBe(
            false
        );

        expect(checkRateLimit(map, 'ip', t0 + 1_001, { windowMs: 1_000, maxRequests: 1 })).toBe(
            true
        );
        expect(map.get('ip')).toEqual({ count: 1, resetTime: t0 + 1_001 + 1_000 });
    });

    it('tracks keys independently', () => {
        expect(checkRateLimit(map, 'a', 0, { windowMs: WINDOW_MS, maxRequests: 1 })).toBe(true);
        expect(checkRateLimit(map, 'a', 1, { windowMs: WINDOW_MS, maxRequests: 1 })).toBe(false);

        expect(checkRateLimit(map, 'b', 2, { windowMs: WINDOW_MS, maxRequests: 1 })).toBe(true);
        expect(map.get('b')).toEqual({ count: 1, resetTime: 2 + WINDOW_MS });
    });

    it('prunes expired records of other keys on every call', () => {
        map.set('stale', { count: 9, resetTime: 100 });

        checkRateLimit(map, 'fresh', 200, { windowMs: WINDOW_MS, maxRequests: 5 });

        expect(map.has('stale')).toBe(false);
        expect(map.has('fresh')).toBe(true);
    });
});

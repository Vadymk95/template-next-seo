import { describe, expect, it } from 'vitest';

import { buildStaticContentSecurityPolicy } from './cspHeader';

const PRODUCTION_POLICY = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    'upgrade-insecure-requests'
].join('; ');

describe('buildStaticContentSecurityPolicy', () => {
    // Exact, so a directive loosened anywhere (a remote `img-src`, a wider `connect-src`) is red.
    it('is exactly this policy in production', () => {
        expect(buildStaticContentSecurityPolicy(false)).toBe(PRODUCTION_POLICY);
    });

    it('adds only unsafe-eval and drops upgrade-insecure-requests in development', () => {
        expect(buildStaticContentSecurityPolicy(true)).toBe(
            PRODUCTION_POLICY.replace(
                "script-src 'self' 'unsafe-inline'",
                "script-src 'self' 'unsafe-eval' 'unsafe-inline'"
            ).replace('; upgrade-insecure-requests', '')
        );
    });
});

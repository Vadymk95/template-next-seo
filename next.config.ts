import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import { buildStaticContentSecurityPolicy } from './shared/lib/cspHeader';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const __rootDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
    // `next dev` otherwise writes its own managed block into AGENTS.md when it detects a coding agent.
    // AGENTS.md is this repo's own law; the one pointer worth keeping from that block is written there by hand.
    agentRules: false,
    headers: async () => {
        const isDev = process.env.NODE_ENV !== 'production';
        const staticCsp = buildStaticContentSecurityPolicy(isDev);
        const securityHeaders: { key: string; value: string }[] = [
            { key: 'X-DNS-Prefetch-Control', value: 'on' },
            { key: 'Content-Security-Policy', value: staticCsp },
            { key: 'X-Frame-Options', value: 'DENY' },
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
            {
                key: 'Permissions-Policy',
                value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
            },
            { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
            { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' }
        ];
        if (process.env.NODE_ENV === 'production') {
            securityHeaders.push({
                key: 'Strict-Transport-Security',
                value: 'max-age=31536000; includeSubDomains'
            });
        }
        return [{ source: '/:path*', headers: securityHeaders }];
    },
    // Pin tracing/Turbopack root so a parent monorepo lockfile does not steal the workspace root
    outputFileTracingRoot: __rootDir,
    turbopack: {
        root: __rootDir
    },
    poweredByHeader: false,
    experimental: {
        // `next dev` otherwise appends an upgrade-reminder block to AGENTS.md, the same write `agentRules`
        // turns off above.
        agentUpgrade: false,
        // `app/global-not-found.tsx` answers an address no route matches with a full document in the
        // first HTML; without it Next sends a bare error shell the browser repairs after its scripts run.
        globalNotFound: true
    },
    compiler: {
        // The logger writes its info, warn and error lines through the console method of that
        // name; `shared/lib/logger.test.ts` fails when this list misses one of them.
        removeConsole:
            process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn', 'info'] } : false
    }
};

export default withNextIntl(nextConfig);

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';

import { routing } from '@/i18n/routing';
import { getRateLimitKey } from '@/shared/lib/middlewareRequest';
import { checkRateLimit } from '@/shared/lib/rateLimitCore';

const intlMiddleware = createIntlMiddleware(routing);

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 100;

// Next runs a POST as a Server Action when it carries `next-action`, and also when it is a form
// post: the content type is exactly application/x-www-form-urlencoded or starts with
// multipart/form-data. A form posted without script sends no `next-action` header, so the header
// alone would leave it unthrottled. This is Next's own rule (getServerActionRequestMetadata in
// next/dist/server/lib/server-action-request-meta.js); proxy.test.ts compares the two.
function isServerActionRequest(request: NextRequest): boolean {
    if (request.method !== 'POST') {
        return false;
    }
    const contentType = request.headers.get('content-type');
    return (
        request.headers.has('next-action') ||
        contentType === 'application/x-www-form-urlencoded' ||
        (contentType?.startsWith('multipart/form-data') ?? false)
    );
}

function enforceRateLimit(request: NextRequest): NextResponse | null {
    const isApi = request.nextUrl.pathname.startsWith('/api/');
    if (!isApi && !isServerActionRequest(request)) {
        return null;
    }

    const key = getRateLimitKey(request);
    if (key === null) {
        return null;
    }
    if (
        !checkRateLimit(
            rateLimitMap,
            key,
            Date.now(),
            RATE_LIMIT_WINDOW_MS,
            RATE_LIMIT_MAX_REQUESTS
        )
    ) {
        return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }
    return null;
}

export function proxy(request: NextRequest): NextResponse {
    const rateResponse = enforceRateLimit(request);
    if (rateResponse) {
        return rateResponse;
    }

    // `/api` answers JSON and 204, which a CSP does not protect: the static policy of `next.config.ts`
    // is all it gets. Documents are prerendered, so they cannot carry a per-request nonce either
    // (DECISIONS.md).
    if (request.nextUrl.pathname.startsWith('/api/')) {
        return NextResponse.next();
    }
    return intlMiddleware(request);
}

export const config = {
    matcher: ['/api/:path*', '/((?!_next|_vercel|api|.*\\..*).*)']
};

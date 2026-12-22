import { logger } from './logger';

/**
 * The rate-limit identity of a request, for `proxy.ts`.
 *
 * Only a header the host overwrites says who the client is: any other (`x-forwarded-for` included) is
 * written by the client. `TRUSTED_IP_HEADER` names that header (`x-vercel-forwarded-for` is the default
 * on Vercel). With none, there is no key and so no limit: a key from the User-Agent would put every
 * visitor with one browser in one bucket.
 */

interface RateLimitRequestLike {
    headers: { get: (name: string) => string | null };
}

const VERCEL_IP_HEADER = 'x-vercel-forwarded-for';

let warned = false;

function trustedIpHeader(): string | undefined {
    const named = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase();
    if (named) {
        return named;
    }
    return process.env.VERCEL === '1' ? VERCEL_IP_HEADER : undefined;
}

// No key means no limit, and that must not be silent: one warning per process, whether the variable is
// unset or names a header the request does not carry (a typo, a host that does not send it).
function warnNotLimitedOnce(name: string | undefined): void {
    if (warned || process.env.NODE_ENV !== 'production') {
        return;
    }
    warned = true;
    const cause =
        name === undefined
            ? 'TRUSTED_IP_HEADER is not set'
            : `a request has no "${name}" header (TRUSTED_IP_HEADER, or the Vercel default)`;
    logger.warn(
        `[rate-limit] ${cause}: the API and Server Actions are not rate limited. ` +
            'Set TRUSTED_IP_HEADER to the header your host overwrites with the client address (see README).'
    );
}

export function getRateLimitKey(request: RateLimitRequestLike): string | null {
    const name = trustedIpHeader();
    const ip = name === undefined ? undefined : request.headers.get(name)?.split(',')[0]?.trim();
    if (ip === undefined || ip === '') {
        warnNotLimitedOnce(name);
        return null;
    }
    return ip;
}

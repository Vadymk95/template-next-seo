/** The Content-Security-Policy `next.config.ts` sends on every response, `/api` included. */

/**
 * Production allows `'unsafe-inline'` for script-src: Next 16 emits inline RSC bootstrap scripts
 * (`self.__next_f.push(...)`) into prerendered HTML at build time, and a per-request nonce never
 * reaches cached HTML. A hash list is impractical because the payload differs per page. The other
 * directives stay tight (`frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, ...).
 * Reason and the way back: `.cursor/brain/DECISIONS.md`.
 */
export function buildStaticContentSecurityPolicy(isDevelopment: boolean): string {
    const directives = [
        "default-src 'self'",
        isDevelopment
            ? "script-src 'self' 'unsafe-eval' 'unsafe-inline'"
            : "script-src 'self' 'unsafe-inline'",
        // Next/font and Tailwind may emit inline style tags
        "style-src 'self' 'unsafe-inline'",
        // No remote image is configured (`images.remotePatterns` is empty); a fork adds its origin here.
        "img-src 'self' data:",
        "font-src 'self' data:",
        // `'self'` only: a fork adds explicit origins (analytics, Sentry, Stripe) when it wires them.
        "connect-src 'self'",
        "worker-src 'self' blob:",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "object-src 'none'"
    ];
    if (!isDevelopment) {
        directives.push('upgrade-insecure-requests');
    }
    return directives.join('; ');
}

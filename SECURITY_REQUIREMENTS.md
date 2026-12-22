# Security requirements

Where the headers live, the lines for sessions and money, and what to check before production. To report a vulnerability in the template itself, see `SECURITY.md`.

## Where it is

This app sets its own headers: they live in code, not on a CDN. Change the header set only in these files; a header added anywhere else is a second source of truth.

| Concern                                | Home                                                                         |
| -------------------------------------- | ---------------------------------------------------------------------------- |
| Security headers, incl. the static CSP | `next.config.ts`, `headers()`                                                |
| CSP strings (static and nonce)         | `shared/lib/cspHeader.ts`                                                    |
| Nonce CSP for `/api`, rate limit       | `proxy.ts`                                                                   |
| CSP violation reports                  | the endpoint named by `CSP_REPORTING_ENDPOINT_NAME` in `shared/constants.ts` |

Document routes are cached, so their policy allows `'unsafe-inline'` scripts; the nonce policy covers `/api` only. Why, and why zod runs jitless: `AGENTS.md` and `.cursor/brain/DECISIONS.md`. Do not set `X-XSS-Protection`: it is deprecated.

## Session, tokens and money

- **The session token lives in an `HttpOnly; Secure; SameSite=Lax` cookie set by the server.** The app never reads it and never stores it: no `localStorage`, no `sessionStorage`, no in-memory copy handed around. Identity comes from an endpoint (`GET /me` shaped), never from parsing a cookie.
- **Thin client, no client-side pricing.** The client never computes, corrects or submits a price, discount or total it derived itself; it sends an intent or an id and renders what the server returns. Money is validated on the server.
- **Third-party scripts** (payments, analytics) load only from origins listed in the CSP, never with `'unsafe-inline'`.
- **COOP and CORP are `same-origin`** and can break OAuth popup flows: use same-tab redirects, or relax the header only for the route that needs a popup.
- **`NEXT_PUBLIC_*` is public.** It is inlined into the client bundle: no secret, key or private endpoint behind that prefix.

## Before production

- [ ] `curl -I` on the deployed origin shows `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- [ ] `NEXT_PUBLIC_APP_URL` is the real origin, not localhost and not the `.invalid` placeholder, in the production build.
- [ ] Every third-party origin the app loads is listed in the CSP, and the violation endpoint receives reports.
- [ ] No token in `localStorage` or `sessionStorage`; no price arithmetic in the client.
- [ ] Upstash variables are set when more than one instance runs, and `RATE_LIMIT_TRUST_PROXY` matches the host.

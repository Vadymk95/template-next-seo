/**
 * CSP reporting endpoint name: the `Reporting-Endpoints` header key in `next.config.ts` and the
 * `report-to` directive in `shared/lib/cspHeader.ts` must match, or browsers drop the reports silently.
 */
export const CSP_REPORTING_ENDPOINT_NAME = 'csp-endpoint';

/** The CSP report path: the header advertises it and the route handler must live there. */
export const API_PATHS = {
    CSP_REPORT: '/api/csp-report'
} as const;

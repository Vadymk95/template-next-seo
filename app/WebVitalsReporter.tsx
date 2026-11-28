'use client';

// Template scaffolding — DO NOT REMOVE as "unused".
// The log-only Web Vitals sender, paired with app/api/vitals/route.ts. Kept minimal until the forked
// MVP picks an analytics vendor. See .cursor/brain/SKELETONS.md → "Template scaffolding".
import { useReportWebVitals } from 'next/web-vitals';

export function WebVitalsReporter(): null {
    useReportWebVitals((metric) => {
        if (typeof fetch === 'undefined') {
            return;
        }
        const body = JSON.stringify(metric);
        void fetch('/api/vitals', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body,
            keepalive: true,
            credentials: 'same-origin'
        });
    });
    return null;
}

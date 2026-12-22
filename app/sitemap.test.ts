import { readdirSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { ROUTES } from './sitemap';

const LOCALE_DIR = path.join(import.meta.dirname, '[locale]');

/** A sitemap cannot enumerate a dynamic `[id]` segment, so it is left out of the comparison. */
const isDynamicSegment = (name: string): boolean => name.startsWith('[') && name.endsWith(']');

/** `(group)` and `@slot` folders are not part of the URL. */
const isUrlless = (name: string): boolean =>
    (name.startsWith('(') && name.endsWith(')')) || name.startsWith('@');

/** Every `page.tsx` under `dir` as the route path it serves, relative to `app/[locale]`. */
const findPageRoutes = (dir: string, routePrefix: string): string[] => {
    const routes: string[] = [];

    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            if (isDynamicSegment(entry.name)) continue;
            const segment = isUrlless(entry.name) ? '' : `/${entry.name}`;
            routes.push(...findPageRoutes(path.join(dir, entry.name), `${routePrefix}${segment}`));
        } else if (entry.name === 'page.tsx') {
            routes.push(routePrefix);
        }
    }

    return routes;
};

describe('sitemap ROUTES', () => {
    it('lists every static app/[locale]/**/page.tsx route', () => {
        const discoveredRoutes = findPageRoutes(LOCALE_DIR, '').sort();
        const declaredRoutes = ROUTES.map(({ path: routePath }) => routePath).sort();

        expect(discoveredRoutes).toEqual(declaredRoutes);
    });
});

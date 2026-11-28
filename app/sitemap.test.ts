import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { ROUTES } from './sitemap';

const LOCALE_DIR = path.join(import.meta.dirname, '[locale]');

/** `[id]`-style folders are dynamic segments — a sitemap can't enumerate them statically, so
 * they're excluded from the comparison here. */
const isDynamicSegment = (name: string): boolean => name.startsWith('[') && name.endsWith(']');

/** `(group)` and `@slot` folders organise files but are not part of the URL. */
const isUrlless = (name: string): boolean =>
    (name.startsWith('(') && name.endsWith(')')) || name.startsWith('@');

/** Every `page.tsx` under `dir`, as the route path it serves (relative to `app/[locale]`,
 * `''` for the index route), skipping dynamic segments and adding no segment for a route group
 * or a slot. */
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
        // Adding a page here without a matching sitemap.ts entry must turn this red.
        const discoveredRoutes = findPageRoutes(LOCALE_DIR, '').sort();
        const declaredRoutes = ROUTES.map(({ path: routePath }) => routePath).sort();

        expect(discoveredRoutes).toEqual(declaredRoutes);
    });
});

describe('findPageRoutes', () => {
    const roots: string[] = [];

    const treeWith = (...pages: string[]): string => {
        const root = mkdtempSync(path.join(tmpdir(), 'sitemap-walk-'));
        roots.push(root);
        for (const page of pages) {
            mkdirSync(path.dirname(path.join(root, page)), { recursive: true });
            writeFileSync(path.join(root, page), '');
        }
        return root;
    };

    afterEach(() => {
        for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
    });

    it('adds no segment for a route group or a parallel-route slot, and still walks it', () => {
        const root = treeWith('(group)/about/page.tsx', '@slot/page.tsx');

        expect(findPageRoutes(root, '').sort()).toEqual(['', '/about']);
    });

    it('keeps a plain folder as a segment and skips a dynamic one', () => {
        const root = treeWith('about/page.tsx', '[id]/page.tsx');

        expect(findPageRoutes(root, '')).toEqual(['/about']);
    });
});

import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, describe, expect, it } from 'vitest';

import { checkBudgets, measureBuild, sharedJsFiles } from './check-bundle-budget.mjs';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'check-bundle-budget.mjs');
const KB = 1024;
const EXCLUDE = ['/_not-found'];

// The fail-closed cases: a budget over fewer files than the build has must be an error, never a pass.
const dirs = [];
afterEach(() => {
    for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

const put = (root, path, content) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
};

// A fake `.next` with one public route, in the shape of a Turbopack build's manifests (Next 16).
const makeBuild = ({ withChunk = true } = {}) => {
    const root = mkdtempSync(join(tmpdir(), 'bundle-budget-'));
    dirs.push(root);
    put(root, 'build-manifest.json', JSON.stringify({ rootMainFiles: ['static/chunks/main.js'] }));
    put(root, 'static/chunks/main.js', randomBytes(4000));
    if (withChunk) put(root, 'static/chunks/page.js', randomBytes(4000));
    put(root, 'app-path-routes-manifest.json', JSON.stringify({ '/[locale]/page': '/[locale]' }));
    const chunks = ['static/chunks/page.js'];
    put(
        root,
        'server/app/[locale]/page_client-reference-manifest.js',
        `globalThis.__RSC_MANIFEST={"/[locale]/page":{"entryJSFiles":{"[project]/app/[locale]/page":${JSON.stringify(chunks)}}}}`
    );
    return root;
};

describe('measureBuild', () => {
    it('refuses a manifest with no shared JS: it would measure 0 and pass', () => {
        expect(() => sharedJsFiles({ rootMainFiles: ['static/css/a.css'] })).toThrow(
            /no shared JS/
        );
    });

    it('fails closed when a listed chunk is not on disk', () => {
        const root = makeBuild({ withChunk: false });

        expect(() => measureBuild(root, { excludeRoutes: EXCLUDE })).toThrow(/page\.js/);
    });

    it('fails closed when there is no build, or no public route is left', () => {
        expect(() =>
            measureBuild(join(tmpdir(), 'no-such-build'), { excludeRoutes: EXCLUDE })
        ).toThrow(/build-manifest\.json/);
        expect(() => measureBuild(makeBuild(), { excludeRoutes: ['/[locale]'] })).toThrow(
            /no public route/
        );
    });
});

describe('checkBudgets', () => {
    it('fails by one byte over a limit and passes exactly on it', () => {
        const budgets = { sharedKb: 10, heaviestRouteKb: 20 };
        const routes = [{ route: '/a', files: [], bytes: 20 * KB }];

        expect(checkBudgets({ sharedBytes: 10 * KB, routes }, budgets).failures).toEqual([]);
        expect(checkBudgets({ sharedBytes: 10 * KB + 1, routes }, budgets).failures).toHaveLength(
            1
        );
        expect(
            checkBudgets(
                { sharedBytes: 1, routes: [{ ...routes[0], bytes: 20 * KB + 1 }] },
                budgets
            ).failures
        ).toHaveLength(1);
    });
});

describe('run as a script', () => {
    const run = (dist, sharedKb) => {
        const budget = join(dist, 'budget.json');
        writeFileSync(
            budget,
            JSON.stringify({
                excludeRoutes: EXCLUDE,
                limitsKb: { sharedFirstLoad: sharedKb, heaviestRouteFirstLoad: 100 }
            })
        );
        return spawnSync(process.execPath, [SCRIPT, dist, budget], { encoding: 'utf8' });
    };

    it('exits 0 within the budget and 1, naming it, over it', () => {
        const build = makeBuild();
        const ok = run(build, 50);
        const over = run(build, 1);

        expect([ok.status, over.status]).toEqual([0, 1]);
        expect(ok.stdout).toContain('/[locale]');
        expect(over.stderr).toMatch(/shared first-load JS/);
    });
});

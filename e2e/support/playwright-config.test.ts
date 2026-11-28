// @vitest-environment node
//
// `*.test.ts` and `*.test.tsx` under `e2e/` are Vitest siblings of a support module, never browser
// specs, but Playwright's default `testMatch` collects both suffixes. Each config has to ignore both,
// and the ignore is read with Playwright's own matcher (the one it runs on `testIgnore`), so a glob
// that looks right but does not match cannot pass here. `@vitest-environment node` avoids jsdom, under
// which importing `@playwright/test` stalls on a synchronous XHR.
import { createRequire } from 'node:module';

import { describe, expect, it } from 'vitest';

import devConfig from '@/playwright.dev.config';
import mainConfig from '@/playwright.config';

type FileMatcher = (filePath: string) => boolean;

// Not part of Playwright's typed surface; `exports` in its package.json publishes the path.
const { createFileMatcher } = createRequire(import.meta.url)('playwright/lib/util') as {
    createFileMatcher: (patterns: unknown) => FileMatcher;
};

const ROOT = '/repo/e2e';
const ignores = (config: { testIgnore?: unknown }, file: string): boolean =>
    createFileMatcher(config.testIgnore ?? [])(`${ROOT}/${file}`);

describe.each([
    ['playwright.config.ts', mainConfig],
    ['playwright.dev.config.ts', devConfig]
] as const)('%s testIgnore', (_name, config) => {
    it.each(['support/x.test.ts', 'support/x.test.tsx'])('skips the unit test %s', (file) => {
        expect(ignores(config, file)).toBe(true);
    });
});

describe('what each config still collects', () => {
    it('keeps a real spec under e2e', () => {
        expect(ignores(mainConfig, 'smoke.spec.ts')).toBe(false);
    });

    it('keeps a real spec under e2e/dev in the dev config', () => {
        expect(ignores(devConfig, 'dev/content-stress.spec.ts')).toBe(false);
    });

    it('leaves e2e/dev to the dev config only', () => {
        expect(ignores(mainConfig, 'dev/content-stress.spec.ts')).toBe(true);
    });
});

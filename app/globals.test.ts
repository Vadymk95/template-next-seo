// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import tailwindcss from '@tailwindcss/postcss';

import postcss from 'postcss';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// `app/globals.css` names the folders Tailwind scans: a class in a folder nobody listed ships no rule.
// This compiles the real stylesheet over a throwaway project, one labelled class per file.
interface Fixture {
    file: string;
    label: string;
}

/** What the named folders hold: its classes MUST ship. */
const APP_SOURCES: Fixture[] = [
    { file: 'app/[locale]/page.tsx', label: 'app' },
    { file: 'shared/ui/card.tsx', label: 'shared-ui' },
    { file: 'features/demo/Panel.tsx', label: 'features' },
    { file: 'messages/en.json', label: 'messages' }
];

/** What no page renders from: its classes MUST NOT ship. */
const NON_APP_FILES: Fixture[] = [
    { file: 'app/[locale]/page.test.tsx', label: 'unit-test' },
    { file: 'e2e/support/helper.ts', label: 'e2e-dir' },
    { file: 'eslint.config.js', label: 'root-config' },
    { file: 'README.md', label: 'markdown' },
    { file: '.cursor/brain/DECISIONS.md', label: 'cursor-dir' },
    { file: 'newfolder/x.tsx', label: 'unlisted-dir' }
];

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const STYLESHEET = readFileSync(path.join(REPO_ROOT, 'app', 'globals.css'), 'utf8');

let project = '';
let css = '';

beforeAll(async () => {
    project = mkdtempSync(path.join(tmpdir(), 'globals-sources-'));
    for (const { file, label } of [...APP_SOURCES, ...NON_APP_FILES]) {
        const utility = `content-['sentinel-${label}']`;
        mkdirSync(path.dirname(path.join(project, file)), { recursive: true });
        // Quoted both ways: in backticks, as a doc quotes a class, and in double quotes, as JSON does.
        writeFileSync(path.join(project, file), `\`${utility}\`\n"${utility}"\n`);
    }
    // So `@import 'tailwindcss'` resolves inside the project.
    symlinkSync(
        path.join(REPO_ROOT, 'node_modules'),
        path.join(project, 'node_modules'),
        'junction'
    );
    // `optimize` follows NODE_ENV by default; pinned off.
    const result = await postcss([tailwindcss({ base: project, optimize: false })]).process(
        STYLESHEET,
        { from: path.join(project, 'app', 'globals.css') }
    );
    css = result.css;
});

afterAll(() => {
    if (project) rmSync(project, { recursive: true, force: true });
});

const shipped = (fixtures: Fixture[]): string[] =>
    fixtures.filter(({ label }) => css.includes(`sentinel-${label}`)).map(({ file }) => file);

describe('app/globals.css scan sources', () => {
    it('ships the classes of the named folders and nothing a test, doc or unlisted folder mentions', () => {
        expect(shipped(APP_SOURCES)).toEqual(APP_SOURCES.map(({ file }) => file));
        expect(shipped(NON_APP_FILES)).toEqual([]);
    });
});

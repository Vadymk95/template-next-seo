import path from 'node:path';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Characters picomatch reads as pattern syntax: in a literal path each one has to be escaped.
const GLOB_SYNTAX = /[\\()[\]{}!+@*?|]/g;

// The files that make `vitest run --changed` run the WHOLE suite instead of the tests the import graph
// reaches: the manifest and the runner's own config, neither of which is part of that graph. The
// runner's defaults (`**/package.json/**`, `**/{vitest,vite}.config.*/**`) end in `/**`, so the config
// pattern matches a directory of that name and never the file, and a `**` does not cross a
// dot-directory, so a checkout under `.worktrees/` matched nothing. A literal path anchored at the
// checkout matches from wherever it lives; the only wildcard is the config file's extension.
export const forceRerunTriggersFor = (root: string): string[] => {
    const anchor = root.split(path.sep).join('/').replace(GLOB_SYNTAX, '\\$&');

    return [`${anchor}/package.json`, `${anchor}/{vitest,vite}.config.*`];
};

export default defineConfig({
    plugins: [
        react({
            jsxRuntime: 'automatic'
        })
    ],
    test: {
        globals: true,
        // The runner default is `!CI`: a committed `.only` would pass every local run and shrink the
        // suite silently, then fail only after the push. Off everywhere, so the failure is local.
        allowOnly: false,
        // A mock keeps its recorded calls and the implementation a test gave it unless the runner
        // resets it, so a test could pass or fail by the order of its neighbours. Reset before each
        // test: a mock a test relies on is configured in that test or in its `beforeEach`.
        mockReset: true,
        // Only the browser SPECS are excluded, not all of `e2e/`: the pure predicates under
        // `e2e/support/` are unit-tested here, which is why the two runners split on the
        // extension (`.spec.ts` = Playwright, `.test.ts` = Vitest) and both configs carry the
        // matching ignore. Excluding the whole directory silently dropped those tests.
        exclude: [
            '**/node_modules/**',
            '**/e2e/**/*.spec.ts',
            '.next/**',
            '.next-dev/**',
            // A Stryker run that fails leaves its sandbox, a full instrumented copy of the repository,
            // in the folder `tempDirName` names; the wildcard `include` below collected its test files as
            // ours. Measured with a probe file under it: `vitest run` ran the file before this line.
            '**/.stryker-tmp/**',
            // The `include` below is a wildcard, so an agent worktree under the repository root -
            // a full second checkout - is collected as if its tests were ours. Measured with a
            // probe file on 2026-09-13: without this line vitest collected it. The sibling repo
            // where this was found first ran 5615 tests instead of 1881 and went red on another
            // checkout's emulator-less suite. Agent worktrees belong OUTSIDE the repository; this
            // line is what makes the gate independent of anyone remembering it.
            '**/.claude/worktrees/**'
        ],
        setupFiles: ['./shared/lib/test-utils/setup.ts'],
        // The runner adds `setupFiles` to this list itself, so the setup file is covered as well.
        forceRerunTriggers: forceRerunTriggersFor(import.meta.dirname),
        coverage: {
            provider: 'v8',
            // text-summary: the four totals in the terminal, not a row per file
            reporter: ['text-summary', 'json'],
            // `scripts/` is gate tooling, not application code. Its DECISION logic
            // is unit-tested in gatelaw (`audit-gate.test.mjs`, `ensure-playwright.test.mjs`);
            // what stays uncovered is the `main()` I/O that spawns npm and writes to
            // the console, which a unit test cannot meaningfully reach. Counting it
            // toward the app thresholds moved statements from 196 to 331 and dropped
            // lines from 93% to 82% without a single line of app code changing —
            // the sibling templates avoid this by scoping coverage `include` to src.
            exclude: ['node_modules/**', 'test/**', '.next/**', 'app/**', 'scripts/**'],
            reportsDirectory: './coverage',
            thresholds: {
                lines: 85,
                branches: 70,
                functions: 75,
                statements: 85
            }
        },
        // One environment per project, chosen by the file's extension, so a new test file lands in the right
        // one with no per-file line. Only a `.tsx` test renders a component, and jsdom costs seconds of
        // setup per file; the gate scripts, config tests and plain `.ts` logic never touch a DOM. A `.ts`
        // test that does needs `// @vitest-environment jsdom` on its first line (`e2e/support/measure.test.ts`).
        // The two `include` lists must not overlap: a file in both would run twice.
        projects: [
            {
                extends: true,
                test: {
                    name: 'node',
                    environment: 'node',
                    // Gate scripts are `.mjs` (executable ESM), so the ts glob does not reach their tests.
                    include: ['**/*.{test,spec}.ts', 'scripts/**/*.{test,spec}.mjs']
                }
            },
            {
                extends: true,
                test: {
                    name: 'dom',
                    environment: 'jsdom',
                    include: ['**/*.{test,spec}.tsx']
                }
            }
        ]
    },
    resolve: {
        alias: {
            '@': import.meta.dirname
        }
    }
});

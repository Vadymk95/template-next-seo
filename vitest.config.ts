import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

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
        // Browser specs belong to Playwright. The `include` below is a wildcard, so an agent worktree
        // under the repository root (a full second checkout) would be collected as ours without this.
        exclude: ['**/node_modules/**', '**/e2e/**', '.next/**', '**/.claude/worktrees/**'],
        setupFiles: ['./shared/lib/test-utils/setup.ts'],
        coverage: {
            provider: 'v8',
            // text-summary: the four totals in the terminal, not a row per file
            reporter: ['text-summary', 'json'],
            // `scripts/` is tooling, not application code: counting it would move the thresholds
            // without a line of app code changing.
            exclude: ['node_modules/**', 'test/**', '.next/**', 'app/**', 'scripts/**'],
            reportsDirectory: './coverage',
            thresholds: {
                lines: 85,
                branches: 70,
                functions: 75,
                statements: 85
            }
        },
        // One environment per project, chosen by the file's extension, so a new test file lands in the
        // right one with no per-file line. Only a `.tsx` test renders a component, and jsdom costs
        // seconds of setup per file; a `.ts` test that needs a DOM says `// @vitest-environment jsdom`.
        // The two `include` lists must not overlap: a file in both would run twice.
        projects: [
            {
                extends: true,
                test: {
                    name: 'node',
                    environment: 'node',
                    // Scripts are `.mjs` (executable ESM), so the ts glob does not reach their tests.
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

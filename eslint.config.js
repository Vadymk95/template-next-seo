import path from 'node:path';

import eslintComments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import pluginImport from 'eslint-plugin-import-x';
import oxlintPlugin from 'eslint-plugin-oxlint';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import pluginReact from 'eslint-plugin-react';
import reactWebApi from 'eslint-plugin-react-web-api';
import tailwind from 'eslint-plugin-tailwindcss';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

import { cssFingerprint } from './scripts/css-fingerprint.mjs';

/** The stylesheet both Tailwind lint rule families read (their settings and the cache fingerprint below). */
const TAILWIND_ENTRY = './app/globals.css';

/** Prefer `@/` over parent-relative imports (aligned with template-1). */
const parentRelativeImportPatternGroup = {
    group: [
        '../*',
        '../../*',
        '../../../*',
        '../../../../*',
        '../../../../../*',
        '../../../../../../*'
    ],
    message:
        'Use the `@/` path alias instead of parent-relative imports (e.g. `@/features/...`, `@/public/...`).'
};

// `shared/lib/zod.ts` turns zod's JIT off, and zod reads that switch when the first object schema is
// built. A module that imports `zod` itself can build a schema before that file has run; the
// `new Function` probe then comes back, the shipped CSP blocks it and the browser reports it.
const zodImportMessage =
    "Import `z` from '@/shared/lib/zod', not from 'zod': that module turns zod's JIT off before any schema is built, and a direct import can run first (the shipped CSP has no 'unsafe-eval').";

const reactFcImportBan = {
    name: 'react',
    importNames: ['FC'],
    message:
        "Use 'FunctionComponent' instead: const MyComponent: FunctionComponent<Props> = ({ ... }) => { ... }"
};

const reactRecommended = {
    ...pluginReact.configs.flat.recommended.rules,
    ...pluginReact.configs.flat['jsx-runtime'].rules,
    'react/prop-types': 'off',
    'react/react-in-jsx-scope': 'off',
    'react/jsx-uses-react': 'off',
    'react/no-array-index-key': 'error',
    'react/no-unstable-nested-components': 'error',
    'react/jsx-no-useless-fragment': ['error', { allowExpressions: true }],
    'react/self-closing-comp': ['error', { component: true, html: false }]
};

export default defineConfig([
    globalIgnores([
        '.next-dev',
        '.next',
        // A crashed Stryker run leaves its sandbox behind; the gate must never lint a copy of the repo.
        '.stryker-tmp',
        'dist',
        'node_modules',
        'playwright-report',
        'test-results',
        'blob-report',
        'playwright/.cache',
        'public/mockServiceWorker.js',
        'next-env.d.ts',
        'postcss.config.mjs',
        // `.cursor/` is tracked for the rules and templates, so a throwaway script an agent leaves there
        // is an untracked file the linters would pick up and red the iterate chain with. Nothing under it
        // is product code.
        '.cursor',
        // An agent worktree created under the repository root is a full SECOND CHECKOUT, and every
        // ignore above is root-anchored, so its copies walk straight past them. Same class as the
        // `.stryker-tmp` line - the gate must never lint a copy of the repo - and measured with a
        // probe file on 2026-09-13: without this line eslint linted the copy as if it were ours.
        // The rule stays that agent worktrees belong OUTSIDE the repository; this line is what
        // makes the gate independent of anyone remembering it.
        '.claude/worktrees'
    ]),
    ...nextCoreWebVitals,
    ...nextTypescript,
    oxlintPlugin.configs['flat/all'],
    // ─── Suppressions must carry their reason ────────────────────────────
    // A bare `// eslint-disable-next-line <rule>` passed the whole gate: nothing
    // asked why. Every directive now needs a `-- reason`, and a blanket
    // `eslint-disable` (no rule named) is refused. Unused directives are already
    // reported by ESLint itself (`linterOptions.reportUnusedDisableDirectives`
    // defaults to "warn", which `--max-warnings 0` turns into a failure), which is
    // why the plugin's deprecated `no-unused-disable` rule is not enabled.
    {
        plugins: eslintComments.recommended.plugins,
        rules: {
            '@eslint-community/eslint-comments/require-description': 'error',
            '@eslint-community/eslint-comments/no-unlimited-disable': 'error'
        }
    },
    {
        files: ['**/*.{ts,tsx}'],
        // The type-checked presets bring the type-aware rules (await-thenable,
        // no-unnecessary-type-assertion, no-unsafe-*, prefer-nullish-coalescing, ...).
        // They sit AFTER the oxlint block on purpose: `flat/all` switches off every rule
        // oxlint implements, including ones the oxlint run never enables
        // (`ban-ts-comment` among them), so the presets must win back.
        extends: [tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked],
        plugins: {
            'import-x': pluginImport,
            react: pluginReact,
            'react-web-api': reactWebApi
        },
        languageOptions: {
            ecmaVersion: 'latest',
            globals: { ...globals.browser, ...globals.node },
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname
            }
        },
        settings: {
            // NOT 'detect' — see the trailing settings block at the end of this
            // file for why that crashes under ESLint 10.
            react: { version: '19.2' },
            'import-x/resolver-next': [
                createTypeScriptImportResolver({
                    alwaysTryTypes: true,
                    // Anchored at this folder like `tsconfigRootDir` above: a relative path is read from
                    // the directory lint started in, and from any other folder every `@/` import
                    // stops resolving.
                    project: path.join(import.meta.dirname, 'tsconfig.json')
                })
            ]
        },
        rules: {
            ...pluginImport.flatConfigs.recommended.rules,
            'import-x/order': [
                'error',
                {
                    groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index']],
                    pathGroups: [
                        {
                            pattern: '@tailwindcss/**',
                            group: 'external',
                            position: 'before'
                        },
                        {
                            pattern: '@/**',
                            group: 'internal',
                            position: 'before'
                        }
                    ],
                    pathGroupsExcludedImportTypes: ['builtin'],
                    alphabetize: { order: 'asc', caseInsensitive: true },
                    'newlines-between': 'always'
                }
            ],
            'import-x/no-cycle': 'error',
            'import-x/no-restricted-paths': [
                'error',
                {
                    zones: [
                        {
                            target: './shared',
                            from: ['./app', './features', './entities'],
                            message:
                                'FSD: shared is the lowest layer; it must not import from app, features, or entities.'
                        },
                        {
                            target: './entities',
                            from: ['./app', './features'],
                            message: 'FSD: entities may only import from shared.'
                        },
                        {
                            target: './features',
                            from: ['./app'],
                            except: ['./actions'],
                            message:
                                'FSD: features may only import from entities/shared; the only allowed app import is a Server Action from app/actions.'
                        }
                    ]
                }
            ],
            'no-console': 'error',

            // ─── Empty catch ─────────────────────────────────────────────────
            // A swallowed error ships silently. Every catch needs real handling or a
            // comment stating why doing nothing is the deliberate disposition.
            'no-empty': ['error', { allowEmptyCatch: false }],

            // ─── Magic numbers — extract to a named constant (exempt below) ───
            // Cheap models scatter literals; force named constants. Ignored:
            // trivial (-1,0,1,2), universal units (60 s/min, 1000 ms/s, 100 %),
            // and the HTTP status codes. A status code is a standard table, not
            // domain magic — `{ status: 404 }` is self-documenting at the use
            // site, which this repo's constants ADR names as a reason NOT to
            // extract. Naming 20 of them would add indirection, not insight.
            // `type Gap = 3 | 5` is a name already, so a numeric literal type declared as an alias
            // passes; the same union written inline in a property type still counts: name it as an alias.
            '@typescript-eslint/no-magic-numbers': [
                'error',
                {
                    ignore: [
                        -1, 0, 1, 2, 60, 100, 1000,
                        // HTTP status codes
                        200, 201, 204, 301, 302, 304, 307, 308, 400, 401, 403, 404, 405, 409, 413,
                        422, 429, 500, 502, 503
                    ],
                    ignoreEnums: true,
                    ignoreReadonlyClassProperties: true,
                    ignoreArrayIndexes: true,
                    ignoreDefaultValues: true,
                    ignoreTypeIndexes: true,
                    ignoreNumericLiteralTypes: true
                }
            ],
            'no-restricted-imports': [
                'error',
                {
                    paths: [reactFcImportBan, { name: 'zod', message: zodImportMessage }],
                    patterns: [
                        parentRelativeImportPatternGroup,
                        { group: ['zod/**'], message: zodImportMessage }
                    ]
                }
            ],
            ...reactRecommended,

            // ─── Browser subscriptions started in an effect ──────────────────
            // A listener, timer, observer or request that outlives its component keeps running after
            // unmount and holds the component's state. Each rule names the one it catches.
            // Catches an event listener added in an effect with no removal in the cleanup.
            'react-web-api/no-leaked-event-listener': 'error',
            // Catches a request started in an effect with no abort in the cleanup.
            'react-web-api/no-leaked-fetch': 'error',
            // Catches an IntersectionObserver started in an effect with no disconnect in the cleanup.
            'react-web-api/no-leaked-intersection-observer': 'error',
            // Catches a setInterval in an effect with no clearInterval in the cleanup.
            'react-web-api/no-leaked-interval': 'error',
            // Catches a ResizeObserver started in an effect with no disconnect in the cleanup.
            'react-web-api/no-leaked-resize-observer': 'error',
            // Catches a setTimeout in an effect with no clearTimeout in the cleanup.
            'react-web-api/no-leaked-timeout': 'error',

            '@typescript-eslint/consistent-type-imports': [
                'error',
                { prefer: 'type-imports', fixStyle: 'inline-type-imports' }
            ],
            '@typescript-eslint/no-import-type-side-effects': 'error',
            '@typescript-eslint/switch-exhaustiveness-check': 'error',
            '@typescript-eslint/no-unused-vars': [
                'error',
                { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' }
            ],
            // ─── Explicit in/out contracts ───────────────────────────────────
            // Every named function declares its output: a variable annotation
            // (const X: FunctionComponent<Props> = () => …), an explicit return
            // type (const useX = (): UseXResult => …), or for RSC/route entries
            // `async function Page(): Promise<ReactElement>`. Inline callbacks
            // passed as arguments/JSX props stay free (allowExpressions).
            '@typescript-eslint/explicit-function-return-type': [
                'error',
                {
                    allowExpressions: true,
                    allowTypedFunctionExpressions: true,
                    allowHigherOrderFunctions: true,
                    allowIIFEs: true
                }
            ],
            // Property-style signatures (`onSelect: (id: string) => void`) get
            // strict contravariant parameter checks; method style (`onSelect(id)`)
            // is checked bivariantly — looser, can hide unsound narrowing.
            '@typescript-eslint/method-signature-style': ['error', 'property'],
            '@typescript-eslint/no-floating-promises': 'error',
            '@typescript-eslint/no-misused-promises': [
                'error',
                {
                    checksVoidReturn: {
                        attributes: false
                    }
                }
            ],
            // `@ts-ignore` hides every error on the next line, including ones introduced later.
            // `@ts-expect-error` fails when the error disappears, so it is allowed with a reason.
            '@typescript-eslint/ban-ts-comment': [
                'error',
                {
                    'ts-ignore': true,
                    'ts-expect-error': 'allow-with-description',
                    'ts-nocheck': true,
                    'ts-check': false
                }
            ]
        }
    },
    // The one module that may import `zod` (see `zodImportMessage`). Flat config REPLACES a rule's
    // options rather than merging them, so this block restates the other restrictions of the block above.
    {
        files: ['shared/lib/zod.ts'],
        rules: {
            'no-restricted-imports': [
                'error',
                { paths: [reactFcImportBan], patterns: [parentRelativeImportPatternGroup] }
            ]
        }
    },
    {
        files: ['shared/ui/**/*.{ts,tsx}', 'features/**/*.{ts,tsx}'],
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector:
                        'Literal[value=/#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\\b/]',
                    message: 'No raw hex colors in components; use a design token.'
                },
                {
                    selector:
                        'TemplateElement[value.raw=/#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\\b/]',
                    message: 'No raw hex colors in components; use a design token.'
                }
            ]
        }
    },
    // Both Tailwind rule families below read the stylesheet on their own, and ESLint's cache keys on the
    // linted file and the resolved config, never on a file a rule opens itself: after a token or utility
    // change a cached run replays the verdicts of the old stylesheet (reproduced: a `@utility` added to
    // `app/globals.css` left the cached run green while a fresh run reported a class-order error).
    // `settings` is part of that key, so a fingerprint of the stylesheet, the local files it imports and
    // the installed version of each package it imports re-lints exactly the files these rules cover.
    // How the hash is built: `scripts/css-fingerprint.mjs`.
    {
        files: ['**/*.tsx'],
        settings: {
            tailwindCssFingerprint: cssFingerprint({
                root: import.meta.dirname,
                entry: TAILWIND_ENTRY
            })
        }
    },
    {
        files: ['**/*.tsx'],
        plugins: { tailwindcss: tailwind },
        settings: {
            tailwindcss: { cssConfigPath: TAILWIND_ENTRY }
        },
        rules: {
            'tailwindcss/no-contradicting-classname': 'error',
            'tailwindcss/classnames-order': 'error',
            'tailwindcss/enforces-shorthand': 'error',
            'tailwindcss/no-unnecessary-arbitrary-value': 'error'
        }
    },
    prettierRecommended,
    {
        files: ['shared/lib/logger.ts'],
        rules: {
            'no-console': 'off'
        }
    },
    {
        files: ['**/*.{test,spec}.{ts,tsx}', 'shared/lib/test-utils/**/*.{ts,tsx}'],
        rules: {
            // Test helpers/fixtures don't need declared return contracts.
            '@typescript-eslint/explicit-function-return-type': 'off',
            '@typescript-eslint/no-empty-function': 'off',
            '@typescript-eslint/no-non-null-assertion': 'off',
            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/no-unsafe-call': 'off',
            '@typescript-eslint/no-unsafe-member-access': 'off',
            '@typescript-eslint/no-unsafe-assignment': 'off',
            '@typescript-eslint/no-floating-promises': 'off',
            '@typescript-eslint/no-misused-promises': 'off',
            'no-console': 'off',
            'no-restricted-syntax': 'off',
            // Fixture values are the point of a test; naming them adds indirection.
            '@typescript-eslint/no-magic-numbers': 'off',
            // `expect(logger.info).toHaveBeenCalled()` reads a method off its object by design,
            // and a mock of an async API keeps the async signature with a synchronous body.
            '@typescript-eslint/unbound-method': 'off',
            '@typescript-eslint/require-await': 'off'
        }
    },
    // ─── Framework config files ──────────────────────────────────────────────
    // `next.config.ts` image `deviceSizes` / `imageSizes` and the Playwright
    // timeouts are values of a documented framework contract, not domain logic.
    // Naming them would move a Next.js table into our vocabulary for no gain.
    {
        files: ['*.config.{ts,js,mjs}'],
        rules: {
            '@typescript-eslint/no-magic-numbers': 'off'
        }
    },
    // ─── Type-aware carve-outs, each tied to a fixed contract ───────────────
    // Next types the `webpack(config)` callback's `config` as `any`
    // (`NextJsWebpackConfig` in next/dist/server/config-shared.d.ts), so every
    // read of it is "unsafe"; `headers()` must return a Promise per `NextConfig`.
    // `next.config.ts` is also the frozen CSP surface (AGENTS.md invariant 7, edits
    // are ask-gated), which is why the rules are relaxed here instead of the file edited.
    {
        files: ['next.config.ts'],
        rules: {
            '@typescript-eslint/no-unsafe-assignment': 'off',
            '@typescript-eslint/no-unsafe-member-access': 'off',
            '@typescript-eslint/no-unsafe-return': 'off',
            '@typescript-eslint/require-await': 'off'
        }
    },
    // `proxy.ts` is the frozen nonce pipeline (AGENTS.md invariant 7, edits are
    // ask-gated). `generateNonce` indexes a fixed-length `Uint8Array` it just
    // allocated, so `bytes[i]!` cannot be undefined. Drop this entry when the file
    // is next opened for a gated change and the loop becomes `for...of`.
    {
        files: ['proxy.ts'],
        rules: {
            '@typescript-eslint/no-non-null-assertion': 'off',
            '@typescript-eslint/prefer-for-of': 'off'
        }
    },
    // Route handlers are `async` by the Next contract (`Response | Promise<Response>`);
    // the sample GET handlers hold no I/O yet, and a fork that adds some should not have
    // to change the exported signature.
    {
        files: ['app/**/route.ts'],
        rules: {
            '@typescript-eslint/require-await': 'off'
        }
    },
    {
        ...tseslint.configs.disableTypeChecked,
        files: ['e2e/**/*.ts', 'playwright.config.ts', 'playwright.dev.config.ts'],
        languageOptions: {
            ...tseslint.configs.disableTypeChecked.languageOptions,
            globals: { ...globals.node }
        },
        rules: {
            ...tseslint.configs.disableTypeChecked.rules,
            '@typescript-eslint/explicit-function-return-type': 'off',
            'import-x/no-cycle': 'off',
            'import-x/order': 'off',
            'no-console': 'off'
        }
    },
    /*
     * Tailwind class HYGIENE, alongside `eslint-plugin-tailwindcss` rather than instead of it — the two
     * rule sets do not overlap. Adopted on a measured pre-flight: `no-deprecated-classes` earns its
     * place immediately because a Tailwind MINOR can rename a utility, the build emits no warning, and
     * `outline-none` -> `outline-hidden` proved a rename can be an accessibility change wearing a
     * rename's clothes.
     *
     * `no-unknown-classes` stays OFF: in a TEMPLATE its failure mode is a false positive on the first
     * hand-written CSS class a consumer adds.
     */
    {
        files: ['**/*.tsx'],
        plugins: { 'better-tailwindcss': betterTailwindcss },
        settings: { 'better-tailwindcss': { entryPoint: TAILWIND_ENTRY } },
        rules: {
            'better-tailwindcss/no-deprecated-classes': 'error',
            'better-tailwindcss/enforce-canonical-classes': 'error'
        }
    },
    /*
     * Complexity ratchet — thresholds sit ABOVE the measured ceiling, so the tree is
     * clean today and only future drift can trip them. Measured 2026-08-09 over
     * app/features/shared/i18n excluding tests (ESLint API probe, every rule warn-zero):
     *   complexity              max 12  (worst: app/api/csp-report/route.ts, features/example-form/ui/ExampleForm.tsx)
     *   max-depth               max 3
     *   max-params              max 5   (worst: shared/lib/rateLimitCore.ts)
     *   max-lines-per-function  max 102 (worst: features/example-form/ui/ExampleForm.tsx)
     *   max-lines               max 143 (worst: app/dev/ui/content-stress/ContentStressPage.tsx)
     * Tests and shared/lib/test-utils are exempt on purpose: a describe block is one
     * function and table-driven suites are long by design, so these rules there would
     * only teach people to split tests for the linter's sake. When a threshold fires,
     * the first answer is to split the function, not to raise the number; raising it
     * needs a fresh measurement and a DECISIONS.md line ("Complexity ratchet" entry).
     */
    {
        files: [
            'app/**/*.{ts,tsx}',
            'features/**/*.{ts,tsx}',
            'shared/**/*.{ts,tsx}',
            'i18n/**/*.{ts,tsx}'
        ],
        ignores: ['**/*.test.*', '**/*.spec.*', 'shared/lib/test-utils/**'],
        rules: {
            complexity: ['error', 15],
            'max-depth': ['error', 4],
            'max-params': ['error', 6],
            'max-lines-per-function': [
                'error',
                { max: 130, skipBlankLines: true, skipComments: true }
            ],
            'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }]
        }
    },
    /*
     * REQUIRED for ESLint 10, do not set back to 'detect'. `eslint-plugin-react`
     * resolves `version: 'detect'` through `detectReactVersion` -> `resolveBasedir`,
     * which calls the `context.getFilename()` API that ESLint 10 removed; every
     * react rule needing the version then throws at load. An explicit string skips
     * that path entirely (`lib/util/version.js`).
     * This block deliberately has NO `files` key, so it applies to every linted file
     * and wins over `eslint-config-next`, which sets 'detect' for its own patterns —
     * pinning only the settings block above is NOT enough, the run then crashes on
     * files matched solely by the Next config.
     * Keep it in step with the `react` major/minor in package.json.
     */
    {
        settings: { react: { version: '19.2' } }
    }
]);

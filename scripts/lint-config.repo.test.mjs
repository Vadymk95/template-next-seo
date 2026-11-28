// What the lint configuration promises and nothing else checks, against the real linters and this
// repository's own configuration.
//
// The Tailwind rules read `app/globals.css` on their own, and ESLint's cache never looks at a file a
// rule opens itself. `eslint.config.js` therefore carries a fingerprint of the stylesheet in `settings`,
// which ESLint hashes into every cache entry. The first block: the real config really carries the
// fingerprint for the files the rules cover (the cache half, against ESLint itself, lives in gatelaw,
// in `lint-config.test.mjs`, and `css-fingerprint.test.mjs` covers the hash). Then one rule option that
// must stay on, linted through the real config. Then: both linters leave `.cursor/` alone, so an
// agent's scratch script there cannot red the iterate chain. And the commit hook: every tracked file
// the format check reads is matched by a `lint-staged` glob, so the hook formats what the push gate
// checks, and a commit that stages only files the linters ignore still passes the hook.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { ESLint, Linter } from 'eslint';
import * as prettier from 'prettier';
import tseslint from 'typescript-eslint';
import { afterEach, describe, expect, it } from 'vitest';

import { cssFingerprint } from './css-fingerprint.mjs';

// Not a direct dependency: load the copy `lint-staged` itself resolves, the matcher it uses.
const picomatch = createRequire(import.meta.resolve('lint-staged'))('picomatch');

// Loading the whole repository config is the cost; the full suite runs these next to sixty other
// files, so the default 5 s limit measured machine load, not the code (10 s seen once).
describe('eslint.config.js', { timeout: 60_000 }, () => {
    const eslint = new ESLint({ cwd: process.cwd() });
    const fingerprint = cssFingerprint({ root: process.cwd(), entry: 'app/globals.css' });

    it('carries the fingerprint of the Tailwind stylesheet for every file the Tailwind rules lint', async () => {
        const config = await eslint.calculateConfigForFile('app/providers.tsx');

        expect(config.settings.tailwindCssFingerprint).toBe(fingerprint);
    });

    it('leaves other files out, so a stylesheet edit does not re-lint them', async () => {
        const config = await eslint.calculateConfigForFile('shared/lib/logger.ts');

        expect(config.settings).not.toHaveProperty('tailwindCssFingerprint');
    });
});

describe('a numeric literal type is not a magic number', { timeout: 60_000 }, () => {
    const MAGIC_NUMBERS = '@typescript-eslint/no-magic-numbers';
    const eslint = new ESLint({ cwd: process.cwd() });

    // The options the real config resolves for the path, the rule run through `Linter`: no TypeScript
    // program is built, so a case costs milliseconds.
    const magicNumbers = async (code, filePath) => {
        const { rules } = await eslint.calculateConfigForFile(filePath);
        const messages = new Linter().verify(
            code,
            [
                {
                    files: ['**/*.ts'],
                    plugins: { '@typescript-eslint': tseslint.plugin },
                    languageOptions: { parser: tseslint.parser, sourceType: 'module' },
                    rules: { [MAGIC_NUMBERS]: rules[MAGIC_NUMBERS] }
                }
            ],
            { filename: filePath }
        );

        // A snippet that does not parse at all must never read as "no finding".
        expect(
            messages.filter(({ fatal }) => fatal),
            'the snippet must parse'
        ).toEqual([]);

        return messages;
    };

    // `type Gap = 3 | 5` names its numbers already; the rule used to ask for a constant behind each.
    it('accepts a union of numeric literal types declared as an alias', async () => {
        const found = await magicNumbers('export type Gap = 3 | 5;\n', 'shared/lib/gap.ts');

        expect(found).toEqual([]);
    });

    it('still counts the same numbers used as values', async () => {
        const found = await magicNumbers(
            'export const scale = (n: number): number => n * 3 + 5;\n',
            'shared/lib/gap.ts'
        );

        expect(found).toHaveLength(2);
    });

    // The option covers a union that is the whole alias; one written inside a property type is not
    // covered, which is why the rule note tells the author to name it as an alias.
    it('still counts a union written inline in a property type', async () => {
        const found = await magicNumbers(
            'export interface Props {\n    max?: 4 | 5;\n}\n',
            'shared/lib/gap.ts'
        );

        expect(found).toHaveLength(2);
    });
});

describe('the agent scratch folder `.cursor/`', { timeout: 60_000 }, () => {
    const roots = [];

    afterEach(() => {
        for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
    });

    // The repository's own oxlint config, applied to a tree holding one file with a violation.
    const oxlintStatus = (place) => {
        const root = mkdtempSync(path.join(tmpdir(), 'oxlint-ignores-'));
        roots.push(root);
        copyFileSync('.oxlintrc.json', path.join(root, '.oxlintrc.json'));
        mkdirSync(path.dirname(path.join(root, place)), { recursive: true });
        writeFileSync(path.join(root, place), 'debugger;\n');
        // oxlint exits 1 when every file is ignored, which would read as a finding.
        writeFileSync(path.join(root, 'clean.mjs'), 'export const clean = 1;\n');

        return spawnSync(
            path.resolve('node_modules/.bin/oxlint'),
            ['--config', '.oxlintrc.json', '--deny-warnings', '.'],
            { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
        ).status;
    };

    it('oxlint ignores it, and still reads the same file anywhere else', () => {
        expect(oxlintStatus('scripts/probe.mjs'), 'the same file outside .cursor/').toBe(1);
        expect(oxlintStatus('.cursor/probe.mjs')).toBe(0);
    });

    it('ESLint ignores it, and still lints the same path anywhere else', async () => {
        const eslint = new ESLint({ cwd: process.cwd() });

        expect(await eslint.isPathIgnored('scripts/probe.mjs'), 'outside .cursor/').toBe(false);
        expect(await eslint.isPathIgnored('.cursor/probe.mjs')).toBe(true);
    });
});

describe('the commit hook formats every file the format check reads', { timeout: 60_000 }, () => {
    // A hook chain exports the git location variables; a child that inherits them reads the wrong repo.
    const GIT_LOCATION_VARIABLES = ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_COMMON_DIR', 'GIT_INDEX_FILE'];

    const trackedFiles = () => {
        const env = Object.fromEntries(
            Object.entries(process.env).filter(([key]) => !GIT_LOCATION_VARIABLES.includes(key))
        );

        return execFileSync('git', ['ls-files', '-z'], {
            encoding: 'utf8',
            env,
            stdio: ['ignore', 'pipe', 'pipe']
        })
            .split('\0')
            .filter(Boolean);
    };

    // `prettier --check .` reads every file that is not ignored and has a parser it can infer.
    const checkedByPrettier = async (files) => {
        const checked = [];
        for (const file of files) {
            const info = await prettier.getFileInfo(file, {
                ignorePath: ['.gitignore', '.prettierignore']
            });
            if (!info.ignored && info.inferredParser !== null) checked.push(file);
        }

        return checked;
    };

    it('matches every such file with at least one lint-staged glob', async () => {
        const { 'lint-staged': globs } = JSON.parse(readFileSync('package.json', 'utf8'));
        // lint-staged's own matcher (`lib/matchFiles.js`, `matchFiles`): a pattern without a slash
        // matches the file name in every folder (`matchBase`, line 16), dotfiles included (line 12).
        // Loaded by path because the package does not export it.
        const { matchFiles } = await import(
            pathToFileURL(path.resolve('node_modules/lint-staged/lib/matchFiles.js')).href
        );
        const files = await checkedByPrettier(trackedFiles());
        const unmatched = files.filter(
            (file) =>
                !Object.keys(globs).some(
                    (pattern) => matchFiles([{ filepath: file }], pattern).length > 0
                )
        );

        expect(files.length, 'the check must see files').toBeGreaterThan(0);
        expect(unmatched, 'files prettier checks but no lint-staged glob matches').toEqual([]);
    });

    // oxlint exits 1 with "No files found to lint" when every file it is given is ignored, and ESLint
    // warns "File ignored because of a matching ignore pattern". A commit that stages only such files
    // (a declaration file, a config file) must still pass the hook, so the configured commands carry the
    // flags that turn both into a quiet success. One tracked file per ignore pattern keeps the case
    // from depending on a file that may be renamed.
    describe('a commit that stages only files the linters ignore', () => {
        const NO_ERROR_FLAG = '--no-error-on-unmatched-pattern';
        const CODE_FILE = /\.(ts|tsx|js|jsx|mjs|cjs)$/;

        const run = (tool, argv, files) =>
            spawnSync(path.resolve('node_modules/.bin', tool), [...argv, ...files], {
                encoding: 'utf8',
                stdio: ['ignore', 'pipe', 'pipe']
            });

        // The command, exactly as lint-staged starts it: its argv plus the staged paths.
        const commandsOf = (tool) => {
            const { 'lint-staged': globs } = JSON.parse(readFileSync('package.json', 'utf8'));

            return Object.entries(globs).flatMap(([glob, commands]) =>
                [commands]
                    .flat()
                    .map((command) => command.split(/\s+/))
                    .filter(([name]) => name === tool)
                    .map(([, ...argv]) => ({ glob, argv }))
            );
        };

        // One tracked file per ignore pattern, among the files the glob hands the command.
        const ignoredFilesFor = async ({ glob }) => {
            const { matchFiles } = await import(
                pathToFileURL(path.resolve('node_modules/lint-staged/lib/matchFiles.js')).href
            );
            const { ignorePatterns } = JSON.parse(readFileSync('.oxlintrc.json', 'utf8'));
            const staged = matchFiles(
                trackedFiles().map((filepath) => ({ filepath })),
                glob
            ).map(({ filepath }) => filepath);

            // A matcher takes (path, returnObject): wrap it so `find` does not pass its index along.
            return ignorePatterns
                .map((pattern) => {
                    const isIgnored = picomatch(pattern, { dot: true });

                    return staged.find((file) => isIgnored(file));
                })
                .filter((file) => file !== undefined);
        };

        it('exits 0 from oxlint, which exits 1 on the same files without the flag', async () => {
            const commands = commandsOf('oxlint');

            expect(commands.length, 'a lint-staged glob must run oxlint').toBeGreaterThan(0);

            for (const command of commands) {
                const files = await ignoredFilesFor(command);

                expect(
                    files.length,
                    `a tracked file oxlint ignores in ${command.glob}`
                ).toBeGreaterThan(0);

                const without = run(
                    'oxlint',
                    command.argv.filter((arg) => arg !== NO_ERROR_FLAG),
                    files
                );
                expect(without.status, 'the files must really be ignored').toBe(1);
                expect(without.stdout + without.stderr).toContain('No files found to lint');

                const configured = run('oxlint', command.argv, files);
                expect(configured.status, configured.stdout + configured.stderr).toBe(0);
            }
        });

        it('prints no ignore warning from ESLint, which warns on the same file without the flag', async () => {
            const [command] = commandsOf('eslint');
            // ESLint's own ignore list, not oxlint's: only a file ESLint ignores gets the warning.
            const eslint = new ESLint({ cwd: process.cwd() });
            let probe;
            for (const file of trackedFiles()) {
                if (CODE_FILE.test(file) && (await eslint.isPathIgnored(file))) {
                    probe = file;
                    break;
                }
            }

            expect(probe, 'a tracked code file ESLint ignores').toBeDefined();

            // `warnIgnored` is ESLint's default and what `--no-warn-ignored` turns off.
            const [result] = await eslint.lintFiles([probe]);
            expect(result.messages[0]?.message).toContain('File ignored because of a matching');

            const configured = run('eslint', command.argv, [probe]);
            expect(configured.status, configured.stdout + configured.stderr).toBe(0);
            expect(configured.stdout + configured.stderr).not.toContain('File ignored');
        });
    });
});

// The guards below lint a snippet with the options THIS repo's ESLint config resolves for a path, so a
// config edit that drops a rule turns a case red. The options come from `calculateConfigForFile` and the
// rule runs through `Linter`: no TypeScript program is built, so a case costs milliseconds.
const guardEslint = new ESLint({ cwd: process.cwd() });

const lintSnippet = (code, filePath, rules, plugins = {}) => {
    const messages = new Linter().verify(
        code,
        [
            {
                files: ['**/*.{ts,tsx}'],
                plugins,
                languageOptions: { parser: tseslint.parser, sourceType: 'module' },
                rules
            }
        ],
        { filename: filePath }
    );

    // A snippet that does not parse at all must never read as "no finding".
    expect(
        messages.filter(({ fatal }) => fatal),
        'the snippet must parse'
    ).toEqual([]);

    return messages;
};

describe('a browser subscription started in an effect is released by its cleanup', () => {
    const PLUGIN = 'react-web-api';
    const ERROR_SEVERITY = 2;

    // Every rule of the family, with a component that starts the subscription and returns nothing, and
    // the same component with the cleanup returned. A listener, a timer, an observer or a request that
    // outlives its component keeps running after it unmounts and holds the component's state.
    const CASES = [
        {
            rule: 'no-leaked-event-listener',
            leaking: [
                "import { useEffect } from 'react';",
                'export const useResize = (onResize: () => void): void => {',
                '    useEffect(() => {',
                "        window.addEventListener('resize', onResize);",
                '    }, [onResize]);',
                '};'
            ],
            released: [
                "import { useEffect } from 'react';",
                'export const useResize = (onResize: () => void): void => {',
                '    useEffect(() => {',
                "        window.addEventListener('resize', onResize);",
                "        return () => window.removeEventListener('resize', onResize);",
                '    }, [onResize]);',
                '};'
            ]
        },
        {
            rule: 'no-leaked-interval',
            leaking: [
                "import { useEffect } from 'react';",
                'export const useTick = (onTick: () => void): void => {',
                '    useEffect(() => {',
                '        setInterval(onTick, 500);',
                '    }, [onTick]);',
                '};'
            ],
            released: [
                "import { useEffect } from 'react';",
                'export const useTick = (onTick: () => void): void => {',
                '    useEffect(() => {',
                '        const id = setInterval(onTick, 500);',
                '        return () => clearInterval(id);',
                '    }, [onTick]);',
                '};'
            ]
        },
        {
            rule: 'no-leaked-timeout',
            leaking: [
                "import { useEffect } from 'react';",
                'export const useDelay = (onDone: () => void): void => {',
                '    useEffect(() => {',
                '        setTimeout(onDone, 500);',
                '    }, [onDone]);',
                '};'
            ],
            released: [
                "import { useEffect } from 'react';",
                'export const useDelay = (onDone: () => void): void => {',
                '    useEffect(() => {',
                '        const id = setTimeout(onDone, 500);',
                '        return () => clearTimeout(id);',
                '    }, [onDone]);',
                '};'
            ]
        },
        {
            rule: 'no-leaked-fetch',
            leaking: [
                "import { useEffect } from 'react';",
                'export const useLoad = (url: string, onData: (data: unknown) => void): void => {',
                '    useEffect(() => {',
                '        void fetch(url).then((response) => response.json()).then(onData);',
                '    }, [url, onData]);',
                '};'
            ],
            released: [
                "import { useEffect } from 'react';",
                'export const useLoad = (url: string, onData: (data: unknown) => void): void => {',
                '    useEffect(() => {',
                '        const controller = new AbortController();',
                '        void fetch(url, { signal: controller.signal })',
                '            .then((response) => response.json())',
                '            .then(onData);',
                '        return () => controller.abort();',
                '    }, [url, onData]);',
                '};'
            ]
        },
        {
            rule: 'no-leaked-intersection-observer',
            leaking: [
                "import { useEffect } from 'react';",
                'export const useSeen = (el: Element, onSeen: () => void): void => {',
                '    useEffect(() => {',
                '        const observer = new IntersectionObserver(onSeen);',
                '        observer.observe(el);',
                '    }, [el, onSeen]);',
                '};'
            ],
            released: [
                "import { useEffect } from 'react';",
                'export const useSeen = (el: Element, onSeen: () => void): void => {',
                '    useEffect(() => {',
                '        const observer = new IntersectionObserver(onSeen);',
                '        observer.observe(el);',
                '        return () => observer.disconnect();',
                '    }, [el, onSeen]);',
                '};'
            ]
        },
        {
            rule: 'no-leaked-resize-observer',
            leaking: [
                "import { useEffect } from 'react';",
                'export const useWatch = (el: Element, onSize: () => void): void => {',
                '    useEffect(() => {',
                '        const observer = new ResizeObserver(onSize);',
                '        observer.observe(el);',
                '    }, [el, onSize]);',
                '};'
            ],
            released: [
                "import { useEffect } from 'react';",
                'export const useWatch = (el: Element, onSize: () => void): void => {',
                '    useEffect(() => {',
                '        const observer = new ResizeObserver(onSize);',
                '        observer.observe(el);',
                '        return () => observer.disconnect();',
                '    }, [el, onSize]);',
                '};'
            ]
        }
    ];

    const leaks = async (
        lines,
        rule,
        filePath = 'features/example-form/ui/useSubscription.tsx'
    ) => {
        const { rules, plugins } = await guardEslint.calculateConfigForFile(filePath);
        const id = `${PLUGIN}/${rule}`;
        // A rule the config leaves off reports nothing, which must never read as a pass.
        expect(rules[id], `${id} must be configured`).toBeDefined();
        return lintSnippet(
            lines.join('\n'),
            filePath,
            { [id]: rules[id] },
            { [PLUGIN]: plugins[PLUGIN] }
        );
    };

    it.each(CASES)('$rule is an error', async ({ rule }) => {
        const { rules } = await guardEslint.calculateConfigForFile(
            'features/example-form/ui/useSubscription.tsx'
        );

        expect([rules[`${PLUGIN}/${rule}`]?.[0]]).toEqual([ERROR_SEVERITY]);
    });

    it.each(CASES)('$rule flags an effect that never releases it', async ({ rule, leaking }) => {
        expect(await leaks(leaking, rule)).toHaveLength(1);
    });

    it.each(CASES)(
        '$rule accepts the effect that returns the cleanup',
        async ({ rule, released }) => {
            expect(await leaks(released, rule)).toEqual([]);
        }
    );

    it('covers a file outside the feature folders too, as the other React rules do', async () => {
        const [{ rule, leaking }] = CASES;

        expect(await leaks(leaking, rule, 'app/dev/useSubscription.tsx')).toHaveLength(1);
    });
});

describe('state derived from other state is computed during render', { timeout: 60_000 }, () => {
    const roots = [];

    afterEach(() => {
        for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
    });

    // ESLint leaves `react-hooks/set-state-in-effect` off: `eslint-plugin-oxlint` switches off every rule
    // oxlint implements, and oxlint reports this one as `react/set-state-in-effect`. So the guard runs the
    // repository's own oxlint config over a tree holding one component.
    const oxlint = (lines) => {
        const root = mkdtempSync(path.join(tmpdir(), 'oxlint-derived-'));
        roots.push(root);
        copyFileSync('.oxlintrc.json', path.join(root, '.oxlintrc.json'));
        const file = path.join(root, 'features/example-form/ui/useFullName.tsx');
        mkdirSync(path.dirname(file), { recursive: true });
        writeFileSync(file, lines.join('\n'));

        const { status, stdout } = spawnSync(
            path.resolve('node_modules/.bin/oxlint'),
            ['--config', '.oxlintrc.json', '--deny-warnings', '.'],
            { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
        );

        return { status, stdout };
    };

    it('flags a state value that an effect rebuilds from other values', () => {
        const { status, stdout } = oxlint([
            "import { useEffect, useState } from 'react';",
            '',
            'export const useFullName = (first: string, last: string): string => {',
            "    const [full, setFull] = useState('');",
            '    useEffect(() => {',
            "        setFull(first + ' ' + last);",
            '    }, [first, last]);',
            '    return full;',
            '};',
            ''
        ]);

        expect(stdout).toContain('set-state-in-effect');
        expect(status).toBe(1);
    });

    it('accepts the value computed while rendering', () => {
        const { status, stdout } = oxlint([
            "export const useFullName = (first: string, last: string): string => first + ' ' + last;",
            ''
        ]);

        expect({ status, stdout: stdout.includes('set-state-in-effect') }).toEqual({
            status: 0,
            stdout: false
        });
    });

    // Known gap, recorded as a test so a later rule that closes it turns this case red on purpose:
    // a state copy of a prop with no effect at all is something no rule of the config reports.
    it('does not flag a state copy of a prop that has no effect (known gap)', () => {
        const { status, stdout } = oxlint([
            "import { useState } from 'react';",
            '',
            'export const useCopy = (props: { value: string }): string => {',
            '    const [value] = useState(props.value);',
            '    return value;',
            '};',
            ''
        ]);

        expect({ status, stdout: stdout.includes('useState') }).toEqual({
            status: 0,
            stdout: false
        });
    });
});

// Every module takes `z` from `shared/lib/zod.ts`, which turns zod's JIT off before any schema is built:
// a direct `zod` import elsewhere is a lint error, and that one module is the only exception. Run
// through the real config's resolved options, as the magic-number cases above.
describe('zod comes from one module', { timeout: 60_000 }, () => {
    const eslint = new ESLint({ cwd: process.cwd() });
    const RULE = 'no-restricted-imports';

    const restricted = async (code, filePath) => {
        const { rules } = await eslint.calculateConfigForFile(filePath);
        return new Linter().verify(
            code,
            [
                {
                    files: ['**/*.ts'],
                    languageOptions: { parser: tseslint.parser, sourceType: 'module' },
                    rules: { [RULE]: rules[RULE] }
                }
            ],
            { filename: filePath }
        );
    };

    it.each([
        "import { z } from 'zod';\n",
        "import type { z } from 'zod';\n",
        "import { z } from 'zod/v4';\n"
    ])('refuses `%s` in an app file', async (code) => {
        const found = await restricted(code, 'features/example-form/model/schema.ts');

        expect(found).toHaveLength(1);
        expect(found[0].message).toContain('@/shared/lib/zod');
    });

    it('accepts the import from the shared module', async () => {
        const found = await restricted(
            "import { z } from '@/shared/lib/zod';\n",
            'features/example-form/model/schema.ts'
        );

        expect(found).toEqual([]);
    });

    it('accepts the direct import in the shared module itself', async () => {
        const found = await restricted("import { z } from 'zod';\n", 'shared/lib/zod.ts');

        expect(found).toEqual([]);
    });
});

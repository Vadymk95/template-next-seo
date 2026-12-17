// The shape of the pull-request workflow is the whole remote gate of this repository: one short
// `build` job for everyone, the full chain (`verify`) for a Dependabot pull request only. A required
// check that is skipped reports success, so a wrong `if:` on either job lets a pull request through
// unchecked and nothing else notices. These cases pin the facts, and the mutation cases flip each
// one in a copy of the file and expect the named finding, so the checker cannot go blind.
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { extractRunSteps } from './docs-check.mjs';

// Resolved from the repo root, not from `import.meta.url`: vitest serves this module over its own
// URL scheme, so a URL-relative path cannot work there.
const CI_PATH = path.join(process.cwd(), '.github/workflows/ci.yml');
const ci = readFileSync(CI_PATH, 'utf8');

// One expression with opposite operators, so exactly one of the two jobs runs on any pull request,
// also when a human pushes onto a Dependabot branch (`github.actor` would be the human there).
const PR_AUTHOR = 'github.event.pull_request.user.login';
const DEPENDABOT_AUTHOR = `${PR_AUTHOR} == 'dependabot[bot]'`;
const NOT_DEPENDABOT_AUTHOR = `${PR_AUTHOR} != 'dependabot[bot]'`;

// The script a Dependabot pull request runs as its whole gate; gate-tiers.json holds its stages but
// names no CI entry, so the script name is pinned here.
const GATE_CHAIN = 'npm run verify:ci';

const unquote = (value) => value.replace(/^(['"])(.*)\1$/, '$2');

/** The lines under a top-level key (`on:`, `jobs:`), up to the next top-level line. */
const topLevelBlock = (lines, key) => {
    const start = lines.findIndex((line) => line === `${key}:`);
    if (start === -1) return [];
    let end = start + 1;
    while (end < lines.length && !/^\S/.test(lines[end])) end += 1;
    return lines.slice(start + 1, end);
};

/** Job id -> its lines (the id line excluded), read at the indent of the first job. */
const readJobs = (lines) => {
    const jobs = new Map();
    let current = null;
    for (const line of topLevelBlock(lines, 'jobs')) {
        const id = /^ {4}([A-Za-z0-9_-]+):\s*$/.exec(line);
        if (id) {
            current = [];
            jobs.set(id[1], current);
        } else if (current) {
            current.push(line);
        }
    }
    return jobs;
};

/** The job's own `if:` (a key at the job level, not a step's). */
const jobCondition = (body) => {
    const line = body.find((entry) => /^ {8}if:/.test(entry));
    return line === undefined ? null : unquote(line.replace(/^ {8}if:\s*/, '').trim());
};

/** Every way the workflow can stop being the shape the repository relies on, by name. */
export const shapeProblems = (text) => {
    const lines = text.split('\n');
    const problems = [];

    const triggers = topLevelBlock(lines, 'on')
        .map((line) => /^ {4}([a-z_]+):/.exec(line)?.[1])
        .filter(Boolean);
    if (triggers.join() !== 'pull_request') problems.push('trigger');

    const jobs = readJobs(lines);
    if ([...jobs.keys()].sort().join() !== 'build,verify') problems.push('jobs');

    if (jobCondition(jobs.get('verify') ?? []) !== DEPENDABOT_AUTHOR) problems.push('verify-if');
    if (jobCondition(jobs.get('build') ?? []) !== NOT_DEPENDABOT_AUTHOR) problems.push('build-if');

    const commands = extractRunSteps((jobs.get('build') ?? []).join('\n')).map(
        (step) => step.command
    );
    const built = commands.indexOf('npm run build');
    if (built === -1 || commands.indexOf('npm run size:check') !== built + 1) {
        problems.push('build-budget');
    }
    // `--exit-code 1` is what turns a found leak into a red job; with 0 the scan can never fail.
    const scansWithFailure = (command) =>
        command.includes('gitleaks" git --redact') && /--exit-code 1(\s|$)/.test(command);
    if (!commands.some(scansWithFailure)) {
        problems.push('build-secret-scan');
    }
    // gitleaks scans the history the checkout holds: a shallow one scans a single commit.
    if (!/^\s+fetch-depth: 0$/m.test((jobs.get('build') ?? []).join('\n'))) {
        problems.push('build-full-history');
    }
    // A Dependabot pull request must run the gate chain, the one thing `verify` exists for.
    const verifyCommands = extractRunSteps((jobs.get('verify') ?? []).join('\n')).map(
        (step) => step.command
    );
    if (!verifyCommands.includes(GATE_CHAIN)) problems.push('verify-gate');
    if (!/^ {4}NEXT_PUBLIC_APP_URL: https:\/\/[\w-]+\.invalid$/m.test(text)) {
        problems.push('build-env');
    }
    // The browser cache key must move on a Playwright bump only. Every Dependabot pull request changes
    // the lock file, so a key that hashes it never hits.
    const verifyText = (jobs.get('verify') ?? []).join('\n');
    const playwrightKey = /^\s+key: (playwright-.*)$/m.exec(verifyText)?.[1] ?? '';
    if (
        playwrightKey.includes('hashFiles') ||
        !playwrightKey.includes('steps.playwright-version.outputs.version') ||
        !verifyText.includes("packages['node_modules/@playwright/test'].version")
    ) {
        problems.push('verify-playwright-key');
    }
    return problems;
};

describe('the pull-request workflow', () => {
    it('has the shape the repository relies on', () => {
        expect(shapeProblems(ci)).toEqual([]);
    });

    it('runs on a pull request into the default branch and on nothing else', () => {
        const lines = ci.split('\n');
        expect(topLevelBlock(lines, 'on').join('\n')).toMatch(
            /pull_request:\s+branches: \[main, master\]/
        );
    });

    it('cancels a superseded run of the same pull request', () => {
        expect(ci).toMatch(/^concurrency:\n {4}group: .+\n {4}cancel-in-progress: true$/m);
    });
});

describe('the shape check notices each fact flipped in a copy', () => {
    const mutate = (from, to) => {
        expect(ci, `the real file lost the text this case flips: ${from}`).toContain(from);
        return ci.replace(from, to);
    };

    it.each([
        [
            'a push trigger',
            'trigger',
            () =>
                mutate(
                    '    pull_request:\n',
                    '    push:\n        branches: [main]\n    pull_request:\n'
                )
        ],
        [
            'a third job',
            'jobs',
            () => `${ci.trimEnd()}\n\n    extra:\n        runs-on: ubuntu-latest\n`
        ],
        ['a renamed build job', 'jobs', () => mutate('    build:\n', '    compile:\n')],
        [
            'the Dependabot author test flipped on verify',
            'verify-if',
            () => mutate(DEPENDABOT_AUTHOR, DEPENDABOT_AUTHOR.replace('==', '!='))
        ],
        [
            'the Dependabot author test flipped on build',
            'build-if',
            () => mutate(NOT_DEPENDABOT_AUTHOR, NOT_DEPENDABOT_AUTHOR.replace('!=', '=='))
        ],
        [
            'the build condition on the actor instead of the author',
            'build-if',
            () => mutate(NOT_DEPENDABOT_AUTHOR, "github.actor != 'dependabot[bot]'")
        ],
        [
            'the build condition removed',
            'build-if',
            () => mutate(`        if: ${NOT_DEPENDABOT_AUTHOR}\n`, '')
        ],
        [
            'the bundle budget removed from build',
            'build-budget',
            () => mutate('run: npm run size:check', 'run: npm run lint')
        ],
        [
            'a shallow checkout on build',
            'build-full-history',
            () => mutate('fetch-depth: 0', 'fetch-depth: 1')
        ],
        [
            'the secret scan told to exit 0 on a leak',
            'build-secret-scan',
            () => mutate('--exit-code 1', '--exit-code 0')
        ],
        [
            'the gate chain replaced by a build on verify',
            'verify-gate',
            () => mutate(`run: ${GATE_CHAIN}`, 'run: npm run build')
        ],
        [
            'the Playwright cache keyed on the lock file again',
            'verify-playwright-key',
            () =>
                mutate(
                    '${{ steps.playwright-version.outputs.version }}',
                    "${{ hashFiles('package-lock.json') }}"
                )
        ],
        [
            'the Playwright version read from another package',
            'verify-playwright-key',
            () =>
                mutate("packages['node_modules/@playwright/test']", "packages['node_modules/next']")
        ]
    ])('%s -> %s', (_label, problem, change) => {
        expect(shapeProblems(change())).toContain(problem);
    });
});

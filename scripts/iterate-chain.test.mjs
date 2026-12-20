// The iterate chain is data in package.json (`verify:iter:inner`), and docs:check keeps its readable view in
// gate-tiers.json equal to it. Nothing says WHICH stages it has to hold, so a stage dropped from both stays
// consistent and silent. Three were once missing, each for a reason that is easy to forget:
//   - ESLint on the changed files: oxlint has no types, so type-aware findings reached the commit hook first;
//   - the layer-scope test by name: it reads configs as text, nothing imports it, `--changed` never selects it;
//   - `typecheck` going through the stale-route-types step and the type generation, which the commit hook
//     reaches by calling the script.
import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));
const iterateSteps = scripts['verify:iter:inner'].split(/\s+&&\s+/);
const hookCommands = readFileSync('.husky/pre-commit', 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => !line.startsWith('#'))
    .flatMap((line) => [
        ...line.matchAll(
            /(?:^|[\s!|;&]|if )(node scripts\/[\w.-]+\.mjs|npm run [\w:-]+|npx --no-install [\w-]+)/g
        )
    ])
    .map((match) => match[1]);

// Every check the commit hook runs, and the step of the iterate chain that finds the same refusal first
// (null: the hook alone runs it). A hook command with no row here fails the "runs every check" case: add its
// iterate counterpart, or say why it has none. A row the hook lost fails the last case: both directions pinned.
const HOOK_COUNTERPART = {
    'npx --no-install lint-staged': null,
    // The sibling rule and the docs drift have no iterate twin: measured no effect there, the hook holds them.
    'node scripts/check-test-siblings.mjs': null,
    'npm run lint:oxlint': 'npm run lint:oxlint',
    'node scripts/docs-trigger.mjs': null,
    // Only named in the hook's remedy message.
    'npm run fix': null
};

describe('the iterate chain', () => {
    it('lints the changed files with ESLint, after the type check', () => {
        const lint = iterateSteps.indexOf('node scripts/lint-changed.mjs');

        expect(lint, 'node scripts/lint-changed.mjs').toBeGreaterThan(-1);
        expect(lint).toBeGreaterThan(iterateSteps.indexOf('npm run typecheck'));
        expect(existsSync('scripts/lint-changed.mjs')).toBe(true);
    });

    it('runs the layer-scope test by name, because `--changed` never selects it', () => {
        const scope = 'scripts/mutation-scope.test.mjs';

        expect(iterateSteps).toContain(`vitest run ${scope}`);
        expect(existsSync(scope)).toBe(true);
    });

    // `next typegen` writes the types `next/root-params` needs, and a fresh clone has no `.next` yet.
    it('type-checks through the steps that drop stale route types and generate the current ones', () => {
        expect(scripts.typecheck).toBe(
            'node scripts/drop-stale-route-types.mjs && next typegen && tsc --noEmit'
        );
        expect(iterateSteps).toContain('npm run typecheck');
    });

    // The commit hook runs no repo-wide format check or type check: the push chains do, and the iterate
    // chain covers the changed files. A drift a commit lets through is caught by the push, on both phases.
    it('leaves the repo-wide format check and type check to the push chains, not the commit hook', () => {
        expect(hookCommands).not.toContain('npm run format:check');
        expect(hookCommands).not.toContain('npm run typecheck');
        for (const chain of ['verify:scaffold', 'verify:enterprise:inner']) {
            const steps = scripts[chain].split(/\s+&&\s+/);
            expect(steps, chain).toContain('npm run format:check');
            expect(steps, chain).toContain('npm run typecheck');
        }
    });

    // The marker check left the chains: the runner refuses a focused test itself, and `docs:check` holds
    // the quarantine rule on every push.
    it('refuses a focused test through the runner, now that no chain runs the marker script', () => {
        expect(readFileSync('vitest.config.ts', 'utf8')).toMatch(/allowOnly:\s*false/);
        expect(existsSync('scripts/check-test-markers.mjs')).toBe(false);
        for (const [name, command] of Object.entries(scripts)) {
            expect(command, name).not.toContain('check-test-markers');
        }
        expect(scripts['verify:enterprise:inner']).toContain('node scripts/docs-check.mjs');
        expect(scripts['verify:scaffold']).toContain('node scripts/docs-check.mjs');
    });

    it('runs every check the commit hook runs (lint-staged is its autofix, not a check)', () => {
        expect(hookCommands.length).toBeGreaterThan(0);
        for (const command of hookCommands) {
            expect(HOOK_COUNTERPART, `the hook runs "${command}"`).toHaveProperty(command);
            const counterpart = HOOK_COUNTERPART[command];
            if (counterpart !== null) {
                expect(iterateSteps, `counterpart of "${command}"`).toContain(counterpart);
            }
        }
    });

    it('still finds in the hook every command the table names, so a check dropped from the hook fails here', () => {
        for (const command of Object.keys(HOOK_COUNTERPART)) {
            expect(hookCommands, `the table names "${command}", the hook no longer does`).toContain(
                command
            );
        }
    });
});

// `next build` type-checks again after the gate's `typecheck` step. The gate may skip that second pass
// only when it ran the first on the same tree right before, so the variable that switches it off is set
// by one script and that script sits after `typecheck` in the push chain; every other build keeps the pass.
describe('the gate build skips the build type pass only after a type check', () => {
    const gateSteps = scripts['verify:enterprise:inner'].split(/\s+&&\s+/);

    it('sets the variable in the gate build script alone', () => {
        // The same command as `build` (the gate expands scripts, so it cannot call `npm run build`).
        expect(scripts['build:typechecked']).toBe(`GATE_TYPECHECKED=1 ${scripts.build}`);
        for (const [name, command] of Object.entries(scripts)) {
            if (name !== 'build:typechecked')
                expect(command, name).not.toContain('GATE_TYPECHECKED');
        }
    });

    it('builds through that script, after the type check, and builds nowhere else in the chain', () => {
        const typecheck = gateSteps.indexOf('npm run typecheck');
        const build = gateSteps.indexOf('npm run build:typechecked');

        expect(typecheck, 'npm run typecheck').toBeGreaterThan(-1);
        expect(build, 'npm run build:typechecked').toBeGreaterThan(typecheck);
        expect(gateSteps).not.toContain('npm run build');
    });

    it('leaves the CI build job and the measure build on the plain build', () => {
        expect(readFileSync('.github/workflows/ci.yml', 'utf8')).not.toContain('GATE_TYPECHECKED');
        expect(readFileSync('scripts/verify-measure.mjs', 'utf8')).not.toContain(
            'GATE_TYPECHECKED'
        );
    });
});

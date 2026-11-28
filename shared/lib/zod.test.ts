import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { z } from './zod';

describe('shared/lib/zod', () => {
    it('turns zod JIT off for the whole process once it is imported', () => {
        expect(z.core.globalConfig.jitless).toBe(true);
    });

    it('still builds and runs a schema', () => {
        const schema = z.object({ name: z.string() });

        expect(schema.parse({ name: 'x' })).toEqual({ name: 'x' });
    });

    // The module only re-exports `z`; a bundler that treats it as free of side effects resolves each
    // import straight to zod and drops the call. `package.json` `sideEffects` is what says otherwise.
    it('is listed in package.json sideEffects, so a production bundle keeps the call', () => {
        const { sideEffects } = JSON.parse(readFileSync('package.json', 'utf8')) as {
            sideEffects: string[];
        };

        expect(sideEffects).toContain('shared/lib/zod.ts');
    });
});

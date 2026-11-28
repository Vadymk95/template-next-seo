import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

describe('WebVitalsReporter scaffolding mark', () => {
    it('carries the Template scaffolding mark and the pointer to SKELETONS.md', () => {
        const source = readFileSync(
            path.join(import.meta.dirname, 'WebVitalsReporter.tsx'),
            'utf8'
        );

        expect(source).toContain('Template scaffolding');
        expect(source).toContain('.cursor/brain/SKELETONS.md');
    });
});

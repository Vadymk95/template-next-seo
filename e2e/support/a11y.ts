import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

const SEVERE_IMPACTS = new Set<string | null | undefined>(['serious', 'critical']);

/**
 * Runs axe-core on the page as it is now and fails on serious or critical violations. Call it after
 * the spec's own readiness assertion: a page caught before it rendered has almost nothing to violate.
 * `target-size` (WCAG 2.2 SC 2.5.8) is off by default in axe-core, so it is switched on here; moderate
 * and minor findings are advice a template cannot act on, so they do not fail.
 */
export const expectNoSevereA11yViolations = async (page: Page): Promise<void> => {
    const results = await new AxeBuilder({ page })
        .options({ rules: { 'target-size': { enabled: true } } })
        .analyze();

    const severe = results.violations
        .filter(({ impact }) => SEVERE_IMPACTS.has(impact))
        .map(
            ({ id, impact, help, nodes }) =>
                `${id} (${String(impact)}): ${help}\n${nodes.map(({ target }) => `    ${JSON.stringify(target)}`).join('\n')}`
        );

    expect(severe, `axe found serious or critical violations on ${page.url()}`).toEqual([]);
};

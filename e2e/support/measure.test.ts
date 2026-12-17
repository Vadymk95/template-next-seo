// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CONTROL_SELECTOR, FIELD_SELECTOR } from './geometry';
import { measureSubtree, type MeasuredElement } from './measure';

/**
 * `measureSubtree` is measured by Playwright in a real browser, but what it reports as a field's
 * text is plain DOM, and that part can be pinned here. jsdom has no layout, so every box measures
 * zero and `checkVisibility` does not exist: both are stubbed to "visible and 30px wide", which
 * keeps the elements in the measurement without claiming anything about their geometry.
 */
const SELECTORS = { control: CONTROL_SELECTOR, field: FIELD_SELECTOR };

const measure = (html: string): Map<string, MeasuredElement> => {
    document.body.innerHTML = `<div id="root">${html}</div>`;
    const root = document.querySelector<HTMLElement>('#root');
    if (!root) throw new Error('fixture root missing');
    // `selector` is the data-slot, so a case can pick its element out by a name it chose.
    return new Map(measureSubtree(root, SELECTORS).elements.map((e) => [e.selector, e]));
};

describe('measureSubtree: the visible text of a field', () => {
    beforeEach(() => {
        Object.defineProperty(HTMLElement.prototype, 'checkVisibility', {
            configurable: true,
            value: () => true
        });
        vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
            bottom: 40,
            height: 40,
            left: 0,
            right: 30,
            top: 0,
            width: 30,
            x: 0,
            y: 0,
            toJSON: () => ({})
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
        Reflect.deleteProperty(HTMLElement.prototype, 'checkVisibility');
        document.body.innerHTML = '';
    });

    it('reads a field named only by its bound label as labelled', () => {
        const measured = measure(`
            <label for="email">Email address</label>
            <input id="email" data-slot="named" />
        `);

        expect(measured.get('named')?.hasTextLabel).toBe(true);
        expect(measured.get('named')?.label).toBe('Email address');
    });

    it('reads a field with no label and no placeholder as unlabelled', () => {
        const measured = measure('<input data-slot="bare" />');

        expect(measured.get('bare')?.hasTextLabel).toBe(false);
        expect(measured.get('bare')?.label).toBe('');
    });

    it('still reads a placeholder alone as labelled', () => {
        const measured = measure('<input data-slot="hinted" placeholder="hint" />');

        expect(measured.get('hinted')?.hasTextLabel).toBe(true);
        expect(measured.get('hinted')?.label).toBe('hint');
    });
});

import { describe, expect, it } from 'vitest';

import { exampleFormSchema } from './schema';

const valid = { name: 'Ada Lovelace', email: 'ada@example.com' };

const firstIssue = (input: unknown): unknown => exampleFormSchema.safeParse(input).error?.issues[0];

describe('exampleFormSchema', () => {
    it('accepts a name and a well-formed email, and strips fields the form does not define', () => {
        expect(exampleFormSchema.safeParse({ ...valid, role: 'admin' }).data).toEqual(valid);
        expect(exampleFormSchema.safeParse({ ...valid, name: 'a'.repeat(100) }).success).toBe(true);
    });

    it.each([
        ['an empty name', { ...valid, name: '' }, 'name', 'Name is required'],
        ['a 101 character name', { ...valid, name: 'a'.repeat(101) }, 'name', 'Name is too long'],
        ['an email with no domain', { ...valid, email: 'ada@' }, 'email', 'Invalid email format'],
        ['a missing name', { email: valid.email }, 'name', undefined]
    ])('rejects %s', (_label, input, field, message) => {
        expect(firstIssue(input)).toMatchObject({
            path: [field],
            ...(message === undefined ? {} : { message })
        });
    });
});

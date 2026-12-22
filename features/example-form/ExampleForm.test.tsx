import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { exampleFormAction } from '@/app/actions/example-form';
import messages from '@/messages/en.json';
import { renderWithProviders } from '@/shared/lib/test-utils/test-utils';

import { ExampleForm } from './ExampleForm';

// The real action resolves server-side translations; the subject here is how the form presents the
// result it gets back.
vi.mock('@/app/actions/example-form', () => ({ exampleFormAction: vi.fn() }));

// The form reads the locale it renders in from next-intl; the provider in these tests only offers
// the one declared locale, so a second one is stubbed to tell the two sources apart.
vi.mock('next-intl', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    useLocale: (): string => 'de'
}));

const typedName = 'Ada Lovelace';
const typedEmail = 'ada@example.com';

const submitTyped = (): void => {
    fireEvent.change(screen.getByLabelText(messages.common.form.name), {
        target: { value: typedName }
    });
    fireEvent.change(screen.getByLabelText(messages.common.form.email), {
        target: { value: typedEmail }
    });
    fireEvent.click(screen.getByRole('button', { name: messages.common.button.submit }));
};

describe('ExampleForm', () => {
    // A Server Action cannot read the locale from the request (`next/root-params` throws there), so
    // the form sends the locale it renders in.
    it('shows the value the server saved, and tells the action which locale it renders in', async () => {
        vi.mocked(exampleFormAction).mockResolvedValue({
            success: true,
            message: messages.common.form.submittedSuccessfully,
            data: { name: 'Ada King', email: typedEmail }
        });
        renderWithProviders(<ExampleForm />);

        submitTyped();
        await screen.findByRole('status');

        expect(screen.getByLabelText(messages.common.form.name)).toHaveValue('Ada King');
        expect(vi.mocked(exampleFormAction).mock.calls[0]?.[0].get('locale')).toBe('de');
    });

    it('keeps what was typed and shows the alert when the server refuses', async () => {
        vi.mocked(exampleFormAction).mockResolvedValue({
            success: false,
            error: 'The server refused this entry'
        });
        renderWithProviders(<ExampleForm />);

        submitTyped();

        expect(await screen.findByRole('alert')).toHaveTextContent('The server refused this entry');
        expect(screen.getByLabelText(messages.common.form.name)).toHaveValue(typedName);
        expect(screen.getByLabelText(messages.common.form.email)).toHaveValue(typedEmail);
    });
});

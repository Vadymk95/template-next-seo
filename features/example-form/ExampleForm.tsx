'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Send } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState, type FunctionComponent } from 'react';
import { useForm, type FieldError, type UseFormRegisterReturn } from 'react-hook-form';

import { exampleFormAction } from '@/app/actions/example-form';
import { exampleFormSchema, type ExampleFormSchema } from '@/features/example-form/schema';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';

interface TextFieldProps {
    id: 'name' | 'email';
    label: string;
    placeholder: string;
    registration: UseFormRegisterReturn;
    error: FieldError | undefined;
    type?: 'email';
}

const TextField: FunctionComponent<TextFieldProps> = ({
    id,
    label,
    placeholder,
    registration,
    error,
    type
}) => (
    <div>
        <label htmlFor={id} className="mb-2 block text-sm font-medium">
            {label}
        </label>
        <Input
            id={id}
            type={type}
            {...registration}
            placeholder={placeholder}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? `${id}-error` : undefined}
        />
        {error && (
            <p id={`${id}-error`} className="mt-1 text-sm text-destructive" role="alert">
                {error.message}
            </p>
        )}
    </div>
);

export const ExampleForm: FunctionComponent = () => {
    const locale = useLocale();
    const tCommon = useTranslations('common');
    const tErrors = useTranslations('errors');
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        setError,
        clearErrors
    } = useForm<ExampleFormSchema>({
        resolver: zodResolver(exampleFormSchema)
    });

    const onSubmit = async (data: ExampleFormSchema): Promise<void> => {
        clearErrors();
        setSubmitSuccess(false);
        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('email', data.email);
        // A Server Action cannot read the locale from the request, so the form sends it.
        formData.append('locale', locale);

        const result = await exampleFormAction(formData);

        // A refusal below leaves what was typed in place; a save shows the value the server stored.
        if (result.success) {
            reset(result.data);
            setSubmitSuccess(true);
            return;
        }

        if (result.fieldErrors) {
            for (const [field, message] of Object.entries(result.fieldErrors)) {
                if (field === 'name' || field === 'email') {
                    setError(field, { message });
                }
            }
        }
        if (result.error) {
            setError('root.serverError', { message: result.error });
        } else if (!result.fieldErrors || Object.keys(result.fieldErrors).length === 0) {
            setError('root.serverError', { message: tErrors('validation.failed') });
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {submitSuccess && (
                <output className="block text-sm text-muted-foreground">
                    {tCommon('form.submittedSuccessfully')}
                </output>
            )}
            {errors.root?.serverError && (
                <p className="text-sm text-destructive" role="alert">
                    {errors.root.serverError.message}
                </p>
            )}
            <TextField
                id="name"
                label={tCommon('form.name')}
                placeholder={tCommon('form.enterName')}
                registration={register('name')}
                error={errors.name}
            />

            <TextField
                id="email"
                type="email"
                label={tCommon('form.email')}
                placeholder={tCommon('form.enterEmail')}
                registration={register('email')}
                error={errors.email}
            />

            <div className="flex gap-4">
                <Button type="submit" disabled={isSubmitting} className="gap-2">
                    {isSubmitting ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                        <Send className="size-4" aria-hidden="true" />
                    )}
                    {isSubmitting ? tCommon('form.submitting') : tCommon('button.submit')}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                        reset();
                    }}
                >
                    {tCommon('button.reset')}
                </Button>
            </div>
        </form>
    );
};

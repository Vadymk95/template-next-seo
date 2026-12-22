import { useTranslations } from 'next-intl';
import type { ReactElement } from 'react';

const INSIDE = ['next', 'intl', 'styling', 'boundary', 'security', 'vitals', 'testing'] as const;
const STEPS = [
    ['setup', 'npm run setup'],
    ['dev', 'npm run dev'],
    ['verify', 'npm run verify']
] as const;

const CARD = 'rounded-lg border bg-card p-4 text-sm text-card-foreground';
/* Its own foreground: inside muted copy the chip's text would sit on the muted background at 4.3:1. */
const CODE = 'rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] break-all text-foreground';

interface SectionProps {
    id: string;
    title: string;
    children: ReactElement;
}

const Section = ({ id, title, children }: SectionProps): ReactElement => (
    <section aria-labelledby={id} className="mt-10">
        <h2 id={id} className="text-xl font-semibold tracking-tight">
            {title}
        </h2>
        {children}
    </section>
);

/** The template seed a fork replaces with its first real route. A server component; copy is in `messages` under `home`. */
export const StartPage = (): ReactElement => {
    const t = useTranslations('home');

    return (
        <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
            <header>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t('title')}</h1>
                <p className="mt-3 max-w-3xl text-lg text-muted-foreground">{t('description')}</p>
                <p className="mt-2 text-sm text-muted-foreground">{t('seed')}</p>
            </header>

            <Section id="inside" title={t('inside.title')}>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {INSIDE.map((key) => (
                        <li key={key} className={CARD}>
                            {t(`inside.${key}`)}
                        </li>
                    ))}
                </ul>
            </Section>

            <Section id="steps" title={t('steps.title')}>
                <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm">
                    {STEPS.map(([key, command]) => (
                        <li key={key}>
                            <code className={CODE}>{command}</code>: {t(`steps.${key}`)}
                        </li>
                    ))}
                    <li>{t('steps.graduate')}</li>
                </ol>
            </Section>
        </div>
    );
};

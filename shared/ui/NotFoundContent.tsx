import type { ReactElement } from 'react';

import { Link } from '@/i18n/navigation';
import { Button } from '@/shared/ui/button';

interface NotFoundContentProps {
    title: string;
    message: string;
    homeLabel: string;
}

// Text comes in as props, not from a hook: a client component here would ship with every page
// (Next sends the root not-found file with each route).
export const NotFoundContent = ({
    title,
    message,
    homeLabel
}: NotFoundContentProps): ReactElement => (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <div className="max-w-md space-y-4 text-center">
            <h1 className="text-6xl font-bold">404</h1>
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="text-muted-foreground">{message}</p>
            <Button asChild>
                <Link href="/">{homeLabel}</Link>
            </Button>
        </div>
    </div>
);

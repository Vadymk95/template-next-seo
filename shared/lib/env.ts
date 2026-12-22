import { z } from 'zod';

/**
 * Public env schema — strict in production to prevent silent SEO disasters.
 *
 * NEXT_PUBLIC_APP_URL drives `metadataBase`, sitemap.xml URLs, robots.txt
 * `sitemap:` line, and `hreflang` alternates. If unset in production, the
 * dev-friendly `http://localhost:3000` default would bake into prerendered
 * HTML and ship to crawlers. In production we therefore require the env var
 * AND reject localhost values. Dev keeps the convenient default.
 */
const isProduction = process.env.NODE_ENV === 'production';

const publicEnvSchema = z.object({
    NEXT_PUBLIC_APP_URL: isProduction
        ? z
              .url({
                  error: 'NEXT_PUBLIC_APP_URL is required in production as a full URL, because the sitemap, robots.txt and page metadata carry it: set it where the build runs, in the environment settings of your host or as NEXT_PUBLIC_APP_URL=https://example.com npm run build.'
              })
              .refine((value) => !value.includes('localhost') && !value.includes('127.0.0.1'), {
                  error: 'NEXT_PUBLIC_APP_URL must not be localhost in production, because that origin would reach crawlers in the sitemap, robots.txt and page metadata: set your public origin where the build runs, in the environment settings of your host or as NEXT_PUBLIC_APP_URL=https://example.com npm run build.'
              })
        : z.url().default('http://localhost:3000')
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

/**
 * Validated public env for server modules (layout, sitemap, robots, config).
 * NEXT_PUBLIC_* is inlined for the client bundle where imported from client files.
 */
export function getPublicEnv(): PublicEnv {
    const result = publicEnvSchema.safeParse({
        NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL
    });
    // The messages above are whole sentences; zod's own `message` is a JSON dump of the issues.
    if (!result.success)
        throw new Error(result.error.issues.map((issue) => issue.message).join(' '));
    return result.data;
}

export function getAppBaseUrl(): string {
    return getPublicEnv().NEXT_PUBLIC_APP_URL.replace(/\/$/, '');
}

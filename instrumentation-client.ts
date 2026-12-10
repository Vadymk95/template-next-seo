// The CSP has no `unsafe-eval`, and zod probes `new Function` unless jitless is set before it builds a schema.
// `__zod_globalConfig` is zod-internal: e2e/example-form.spec.ts fails if a zod release renames it.
const zodGlobal = globalThis as typeof globalThis & { __zod_globalConfig?: { jitless?: boolean } };

(zodGlobal.__zod_globalConfig ??= {}).jitless = true;

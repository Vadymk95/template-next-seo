import { z } from 'zod';

// The shipped CSP has no 'unsafe-eval', so zod's JIT probe (`new Function`) is blocked and browsers
// report it as a violation even though zod catches it; `jitless` skips the probe. Zod reads the switch
// when an object schema is built, so it has to be set before any schema exists. That holds whatever
// order the modules load in only because every module takes `z` from here: a direct `import ... from
// 'zod'` is a lint error (`no-restricted-imports` in eslint.config.js).
z.config({ jitless: true });

// This module only re-exports `z`, so a bundler that trusts a package's side-effect list would resolve
// every import of it straight to zod and drop the call above: `package.json` `sideEffects` names this
// file, and `shared/lib/zod.test.ts` fails when it does not.
export { z };

// One-off fork setup: npm run setup -- --name my-app --title "My App"
// Renames the package and the product title, installs the git hooks (`.npmrc` turns install scripts
// off), generates the route types the first lint needs, then deletes itself. Refuses a dirty tree.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

// The one place that knows where the template states its name and title.
const OLD_TITLE = 'Next.js SEO Template';
const RATE_LIMIT_FILE = 'shared/lib/upstashRateLimit.ts';

const fail = (message) => {
    console.error(`setup: ${message}`);
    process.exit(1);
};

const { values } = parseArgs({
    options: { name: { type: 'string' }, title: { type: 'string' } },
    strict: true
});
const { name, title } = values;
if (!name || !title) fail('usage: npm run setup -- --name my-app --title "My App"');
if (!/^[a-z0-9][a-z0-9._~-]*$/.test(name)) fail(`"${name}" is not a valid package name`);
if (/\p{Cc}/u.test(title)) fail('the title has control characters');
if (execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim() !== '') {
    fail('the working tree is not clean: commit or stash first');
}

// Read everything and check every spot first, so a template that drifted is refused before anything is written.
const files = new Map();
const read = (file) => files.get(file) ?? files.set(file, readFileSync(file, 'utf8')).get(file);
const oldName = JSON.parse(read('package.json')).name;
const nameKey = (value) => `"name": ${JSON.stringify(value)}`;
const inJson = (text) => JSON.stringify(text).slice(1, -1);
// [file, text now, text after, how many times it must appear]
const spots = [
    ['package.json', nameKey(oldName), nameKey(name), 1],
    ['package-lock.json', nameKey(oldName), nameKey(name), 2],
    ['messages/en.json', inJson(OLD_TITLE), inJson(title), 4],
    [RATE_LIMIT_FILE, `'${oldName}:ratelimit'`, `'${name}:ratelimit'`, 1],
    ['README.md', `# ${OLD_TITLE}\n`, `# ${title}\n`, 1],
    ['AGENTS.md', `# ${oldName} `, `# ${name} `, 1]
];
for (const [file, from, , count] of spots) {
    const found = read(file).split(from).length - 1;
    if (found !== count)
        fail(`${file} holds ${String(found)} of ${from}, expected ${String(count)}`);
}
for (const [file, from, to] of spots)
    files.set(
        file,
        read(file).replaceAll(from, () => to)
    );
for (const [file, text] of files) writeFileSync(file, text);

execFileSync('npm', ['run', 'prepare'], { stdio: 'inherit' });
// The first lint reads the route types Next generates; a fresh clone has none.
execFileSync('npx', ['--no-install', 'next', 'typegen'], { stdio: 'inherit' });

writeFileSync('package.json', read('package.json').replace(/\n {8}"setup": "[^"]*",/, ''));
rmSync(import.meta.filename);
console.log(`setup done: ${name} / ${title}. Review with git diff, then commit.`);

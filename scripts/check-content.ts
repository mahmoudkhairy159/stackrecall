/**
 * Checks every topic: front matter, required sections, links, leftover TODOs, and
 * that each complete PHP example runs and prints the output shown under it. In
 * categories that use the guide template, PHP files are only checked for syntax. In
 * categories that use the topic template, a complete example with an output is run, and
 * every other PHP block is checked for syntax.
 */
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { icons } from 'lucide-react';
import { topicSchema } from '../lib/topic-schema';

const root = join(import.meta.dir, '..');
const contentDir = join(root, 'content/docs');
const PHP_WORKERS = 4;

const only = process.argv[2]?.replaceAll('\\', '/').replace(/^content\/docs\//, '') ?? '';
const errors: string[] = [];
const report = (file: string, message: string) => {
  if (file.startsWith(only)) errors.push(`${file}: ${message}`);
};

const stripCode = (text: string) =>
  text.replace(/^[ \t]*(```+)[\s\S]*?^[ \t]*\1/gm, '').replace(/`[^`\n]*`/g, '');
const sections = (text: string) => [...stripCode(text).matchAll(/^## (.+)$/gm)].map((match) => match[1].trim());

type Page = { file: string; url: string; body: string; data: ReturnType<typeof topicSchema.parse> };

const files = [...new Bun.Glob('**/*.mdx').scanSync(contentDir)].map((file) => file.replaceAll('\\', '/')).sort();
const pages: Page[] = [];

for (const file of files) {
  const text = (await Bun.file(join(contentDir, file)).text()).replaceAll('\r\n', '\n');
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    report(file, 'no front matter');
    continue;
  }
  if (/\bTODO\b/.test(text)) report(file, 'still has a TODO');

  let raw: unknown;
  try {
    raw = Bun.YAML.parse(match[1]);
  } catch (error) {
    report(file, `front matter is not valid YAML: ${(error as Error).message}`);
    continue;
  }
  const parsed = topicSchema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) report(file, `front matter "${issue.path.join('.')}": ${issue.message}`);
    continue;
  }
  if (!(parsed.data.icon in icons)) report(file, `"${parsed.data.icon}" is not a Lucide icon name, or is only an alias of one`);
  const url = `/${file.replace(/\.mdx$/, '').replace(/\/index$/, '')}`;
  pages.push({ file, url, body: match[2], data: parsed.data });
}

const urls = new Set(pages.map((page) => page.url));
const categories = new Map(pages.filter((page) => page.file.endsWith('/index.mdx')).map((page) => [page.url, page]));
const required = {
  pattern: sections(await Bun.file(join(root, 'templates/pattern.mdx')).text()),
  concept: sections(await Bun.file(join(root, 'templates/concept.mdx')).text()),
  guide: sections(await Bun.file(join(root, 'templates/guide.mdx')).text()),
  topic: sections(await Bun.file(join(root, 'templates/topic.mdx')).text()),
};

if (!files.some((file) => file.startsWith(only))) errors.push(`No topics match "${only}".`);

for (const path of new Bun.Glob('**/meta.json').scanSync(contentDir)) {
  const file = path.replaceAll('\\', '/');
  const text = await Bun.file(join(contentDir, file)).text();
  if (/\bTODO\b/.test(text)) report(file, 'still has a TODO');
  try {
    const { pages: slugs = [] } = JSON.parse(text) as { pages?: string[] };
    for (const slug of slugs) {
      // Skip Fumadocs syntax: "...", "---Separator---" and "[Label](url)".
      if (/^(\.\.\.|---|\[)/.test(slug)) continue;
      const target = file.replace(/meta\.json$/, slug);
      if (!files.some((page) => page === `${target}.mdx` || page.startsWith(`${target}/`))) report(file, `lists "${slug}", which does not exist`);
    }
  } catch {
    report(file, 'is not valid JSON');
  }
}

// Without `expected`, the code needs a framework around it and only its syntax is checked.
type Example = { file: string; code: string; expected?: string };
const examples: Example[] = [];

for (const page of pages.filter((page) => page.file.startsWith(only))) {
  for (const url of page.data.related) {
    if (!urls.has(url)) report(page.file, `related topic ${url} does not exist`);
    if (url === page.url) report(page.file, 'lists itself as related');
  }
  for (const [, target] of stripCode(page.body).matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|#)/.test(target)) continue;
    if (!target.startsWith('/')) report(page.file, `link ${target} must start with "/" or "https://"`);
    else if (!urls.has(target.split('#')[0].replace(/\/$/, ''))) report(page.file, `link ${target} goes nowhere`);
  }
  if (categories.has(page.url)) continue;

  const category = categories.get(`/${page.file.split('/')[0]}`);
  if (!category) {
    report(page.file, 'its category has no index.mdx');
    continue;
  }
  const found = sections(page.body);
  const template = category.data.template ?? 'concept';
  const needsReading = template === 'guide' && category.data.furtherReading !== false;
  const expectedSections = template === 'guide' && !needsReading
    ? required.guide.filter((name) => name !== 'Further reading')
    : required[template];
  const missing = expectedSections.filter((name) => !found.includes(name));
  if (missing.length > 0) report(page.file, `missing sections: ${missing.join(', ')}`);
  else if (found.filter((name) => expectedSections.includes(name)).join() !== expectedSections.join())
    report(page.file, `sections are out of order, expected: ${expectedSections.join(', ')}`);

  const questions = [...page.body.matchAll(/<Recall q="[^"]+">/g)].length;
  if (questions < 3 || questions > 5) report(page.file, `has ${questions} recall questions, expected 3 to 5`);

  if (category.data.template === 'topic') {
    if (!/^```(?!mermaid|text)\w/m.test(page.body)) report(page.file, 'has no code example');
    for (const [, code, expected] of page.body.matchAll(/^```php[^\n]*\n([\s\S]*?)^```(?:\n+```text title="Output"\n([\s\S]*?)^```)?/gm)) {
      const complete = code.startsWith('<?php');
      if (expected !== undefined && !complete) report(page.file, 'an example with an output must start with <?php');
      examples.push({ file: page.file, code: complete ? code : `<?php\n${code}`, expected });
    }
    continue;
  }

  if (category.data.template === 'guide') {
    if (!/^```/m.test(page.body)) report(page.file, 'has no code example');
    if (needsReading && !page.body.split(/^## Further reading$/m)[1]?.split(/^## /m)[0].includes('](https:')) report(page.file, 'has no link under Further reading');
    for (const [, code] of page.body.matchAll(/^```php[^\n]*\n(<\?php[\s\S]*?)^```/gm)) examples.push({ file: page.file, code });
    continue;
  }

  // A block that opens with <?php is a complete program; anything else is an excerpt.
  // Tabs with the same example in other languages may sit between it and the output.
  const programs = [...page.body.matchAll(/^```php[^\n]*\n(<\?php[\s\S]*?)^```\n+(?:^```\w+[^\n]* tab=[\s\S]*?^```\n+)*(?:^```text title="Output"\n([\s\S]*?)^```)?/gm)];
  if (programs.length === 0) report(page.file, 'has no complete PHP example');
  for (const [, code, expected] of programs) {
    if (expected === undefined) report(page.file, 'a PHP example has no ```text title="Output" block after it');
    else examples.push({ file: page.file, code, expected });
  }
}

const php = Bun.which('php');
if (!php) {
  if (process.env.CI) errors.push('PHP is not installed, so the examples could not be run');
  else console.warn('PHP is not installed: the examples were not run.');
} else {
  const dir = await mkdtemp(join(tmpdir(), 'stackrecall-'));
  const queue = examples.entries();
  const worker = async () => {
    for (const [index, example] of queue) {
      const script = join(dir, `example-${index}.php`);
      await writeFile(script, example.code);
      const run = Bun.spawn([php, '-d', 'display_errors=stderr', '-d', 'error_reporting=-1', ...(example.expected === undefined ? ['-l'] : []), script], {
        stdout: 'pipe',
        stderr: 'pipe',
        timeout: 10_000,
      });
      const [stdout, stderr, code] = await Promise.all([
        new Response(run.stdout).text(),
        new Response(run.stderr).text(),
        run.exited,
      ]);
      const actual = stdout.replaceAll('\r\n', '\n').trimEnd();
      if (code !== 0 || stderr.trim()) report(example.file, `PHP example failed (exit ${code}): ${stderr.trim() || actual}`);
      else if (example.expected !== undefined && actual !== example.expected.trimEnd())
        report(example.file, `PHP output differs.\n--- shown\n${example.expected.trimEnd()}\n--- actual\n${actual}`);
    }
  };
  try {
    await Promise.all(Array.from({ length: PHP_WORKERS }, worker));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const checked = files.filter((file) => file.startsWith(only)).length;
if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problem(s) in ${checked} pages.`);
  process.exit(1);
}
console.log(`${checked} pages and ${php ? examples.length : 0} PHP examples passed.`);

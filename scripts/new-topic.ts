/**
 * Creates a topic from a template, plus its category and group when they are new.
 *
 *   bun run new solid/open-closed
 *   bun run new design-patterns/behavioral/strategy
 */
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = join(import.meta.dir, '..');
const contentDir = join(root, 'content/docs');

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const titleFrom = (slug: string) => {
  const words = slug.replaceAll('-', ' ');
  return words[0].toUpperCase() + words.slice(1);
};

const path = process.argv[2]?.replace(/\.mdx$/, '');
if (!path) fail('Usage: bun run new <category>/[group]/<topic>');

const segments = path.split('/');
if (segments.length < 2 || segments.length > 3) fail('Use <category>/<topic> or <category>/<group>/<topic>.');
const invalid = segments.find((segment) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(segment));
if (invalid !== undefined) fail(`"${invalid}" must be lowercase words joined by hyphens, such as "open-closed".`);

const topic = segments.at(-1)!;
if (topic === 'index') fail('"index" is reserved for the category page.');
const [category] = segments;
const file = join(contentDir, `${path}.mdx`);
if (existsSync(file)) fail(`content/docs/${path}.mdx already exists.`);

const created: string[] = [];
async function create(relativePath: string, body: string) {
  await writeFile(join(contentDir, relativePath), body, { flag: 'wx' });
  created.push(`content/docs/${relativePath}`);
}

await mkdir(join(contentDir, ...segments.slice(0, -1)), { recursive: true });

const categoryIndex = join(contentDir, category, 'index.mdx');
if (!existsSync(categoryIndex)) {
  await create(
    `${category}/index.mdx`,
    `---\ntitle: ${titleFrom(category)}\ndescription: TODO one sentence on what this category covers.\nicon: Folder\ntemplate: concept\n---\n`,
  );
}

if (segments.length === 3 && !existsSync(join(contentDir, category, segments[1], 'meta.json'))) {
  const meta = { title: titleFrom(segments[1]), description: 'TODO one sentence on what these topics share.' };
  await create(`${category}/${segments[1]}/meta.json`, `${JSON.stringify(meta, null, 2)}\n`);
}

const frontMatter = (await Bun.file(categoryIndex).text()).match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
const settings = Bun.YAML.parse(frontMatter) as { template?: string; furtherReading?: boolean } | null;
const template = settings?.template ?? 'concept';
let body = await Bun.file(join(root, 'templates', `${template}.mdx`)).text();
if (template === 'guide' && settings?.furtherReading === false) {
  body = body.replace(/\s*^## Further reading[\s\S]*$/m, '\n');
}
await create(`${path}.mdx`, body.replaceAll('{{title}}', titleFrom(topic)));

console.log(`Created:\n${created.map((name) => `  ${name}`).join('\n')}`);
console.log('\nReplace every TODO, then run: bun run check');

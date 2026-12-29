# StackRecall

Software topics, written to be restudied. **[Read them online](https://mahmoudkhairy159.github.io/stackrecall/)**

Each topic explains why it matters, how it works and where it goes wrong, with a worked example. It ends with questions to test what you still remember.

It covers OOP from the basics up, SOLID, the 22 classic design patterns, database design and performance, Laravel and Angular, with first topics in system design, algorithms and web APIs.

## Add a topic

```bash
bun install
bun run new solid/open-closed
```

This creates `content/docs/solid/open-closed.mdx` from a template. Replace every `TODO`, then:

```bash
bun run dev      # http://localhost:3000/stackrecall
bun run check
```

The sidebar, home page, category page and search pick the topic up on their own.

- **New category:** use a new first name, such as `bun run new networking/dns`. It also creates the category's `index.mdx`, where you set its title, description and icon.
- **Group inside a category:** use three parts, such as `bun run new design-patterns/architectural/repository`. The group's title and description are in its `meta.json`.
- **Order:** topics sort by name. To change that, list them under `pages` in a `meta.json`, ending with `"..."` for the rest.

### Front matter

| Field | What it is |
|---|---|
| `title`, `description` | Shown on the page, in search and in link previews |
| `icon` | A [Lucide](https://lucide.dev/icons) name in PascalCase, such as `Route` |
| `level` | `beginner`, `intermediate` or `advanced` |
| `related` | Topics to study next, such as `/design-patterns/behavioral/state` |
| `template` | Category pages only: `pattern`, `concept`, `guide` or `topic`. Sets the template and the sections its topics must have |
| `furtherReading` | Set to `false` on a guide category to omit the Further reading section when creating and checking lessons. Defaults to `true`. |

### Writing a topic

- **PHP examples:** a block that opens with `<?php` must be a complete program, followed by a `text` block titled `Output`. The check runs it and compares the two. Leave `<?php` out for an excerpt. In `guide` categories such as Laravel, code needs its framework, so only the syntax of complete files is checked. In `topic` categories, a complete example followed by its output is run, and every other PHP block gets a syntax check.
- **Another language:** put a second code block right after the first and give both a tab, such as ` ```ts tab="TypeScript" `.
- **Diagrams:** use a `mermaid` code block.
- **Questions:** `<Recall q="Your question?">` with the answer inside, 3 to 5 per topic.

To check one folder, run `bun run check design-patterns/creational`.

## How it's organised

```
content/docs/   topics: category / optional group / topic.mdx
templates/      starting points for new topics
scripts/        new, check and preview commands
app/            pages, built with Next.js and Fumadocs
components/     tiles, recall questions, diagrams, search
lib/catalog.ts  reads categories and topics from the content folders
```

## Publishing

Every push to `main` runs the checks, builds a static site and publishes it to GitHub Pages. To see the exact build first, run `bun run build`, then `bun run preview`.

If you fork this under another name, change `basePath` in `next.config.mjs`, `base` in `scripts/preview.ts`, and the addresses in `lib/shared.ts`.

## Licence

[MIT](LICENSE), for the code and the notes.

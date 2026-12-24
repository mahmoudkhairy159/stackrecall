import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'StackRecall';
export const appDescription =
  'Software topics written to be restudied: OOP, SOLID, design patterns, databases, Laravel, Angular and more, each ending in questions to test your memory.';
export const siteOrigin = 'https://mahmoudkhairy159.github.io';
export const repoUrl = 'https://github.com/mahmoudkhairy159/stackrecall';
// Plain <img> and fetch URLs are not prefixed by Next, so they need this.
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
/** Root-relative Markdown links need the full address once a page is read outside the site. */
export const absoluteLinks = (markdown: string) => markdown.replaceAll('](/', `](${siteOrigin}${basePath}/`);
export const docsRoute = '/';
export const docsImageRoute = '/og/docs';
export const docsContentRoute = '/llms.mdx/docs';

const getContentUrl = createGetUrl(docsContentRoute);

export function getPageMarkdownUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'content.md'];

  return { segments, url: getContentUrl(segments, page.locale) };
}

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}

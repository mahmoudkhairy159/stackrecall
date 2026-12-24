import { llms, loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { metaSchema } from 'fumadocs-core/source/schema';
import { defineDocs } from 'fumadocs-mdx/macro';
import { absoluteLinks, basePath, docsRoute, siteOrigin } from './shared';
import { topicSchema } from './topic-schema';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: topicSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  plugins: [lucideIconsPlugin()],
});

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${siteOrigin}${basePath}${page.url})

${absoluteLinks(await page.data.getText('processed'))}`,
});

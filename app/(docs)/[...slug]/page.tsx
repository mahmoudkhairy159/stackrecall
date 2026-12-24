import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { getMDXComponents } from '@/components/mdx';
import { Tiles } from '@/components/tiles';
import { getCategories, getTopic } from '@/lib/catalog';
import { basePath, getPageImageUrl, getPageMarkdownUrl, repoUrl } from '@/lib/shared';
import { source } from '@/lib/source';

export default async function Page(props: PageProps<'/[...slug]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const body = <MDX components={getMDXComponents({ a: createRelativeLink(source, page) })} />;
  const category = getCategories().find((item) => item.url === page.url);

  if (category) {
    return (
      <DocsPage full footer={{ enabled: false }}>
        <div className="topic-title">
          {category.icon}
          <DocsTitle className="display-title">{page.data.title}</DocsTitle>
        </div>
        <DocsDescription className="mb-0 max-w-[65ch]">{page.data.description}</DocsDescription>
        <DocsBody className="max-w-[70ch] flex-none">{body}</DocsBody>
        <div className="catalog">
          {category.groups.map((group) => (
            <section key={group.id} id={group.id}>
              {group.title && <h2 className="text-2xl font-bold tracking-tight">{group.title}</h2>}
              {group.description && <p className="mt-2 max-w-[60ch] text-fd-muted-foreground">{group.description}</p>}
              <Tiles topics={group.topics} />
            </section>
          ))}
        </div>
      </DocsPage>
    );
  }

  const markdownUrl = basePath + getPageMarkdownUrl(page).url;
  const related = page.data.related.flatMap((url) => getTopic(url) ?? []);

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <div className="topic-title">
        {getTopic(page.url)?.icon}
        <DocsTitle className="display-title">{page.data.title}</DocsTitle>
      </div>
      <DocsDescription className="mb-0 max-w-[65ch]">{page.data.description}</DocsDescription>
      <div className="flex flex-wrap items-center gap-2 border-b pb-6">
        {page.data.level && <span className="me-2 text-sm font-semibold capitalize">{page.data.level}</span>}
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={`${repoUrl}/blob/main/content/docs/${page.path}`} />
      </div>
      <DocsBody>
        {body}
        {related.length > 0 && (
          <>
            <h2>Study next</h2>
            <Tiles topics={related} />
          </>
        )}
      </DocsBody>
    </DocsPage>
  );
}

export function generateStaticParams() {
  return source.generateParams().filter((params) => params.slug.length > 0);
}

export async function generateMetadata(props: PageProps<'/[...slug]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    openGraph: { images: basePath + getPageImageUrl(page).url },
  };
}

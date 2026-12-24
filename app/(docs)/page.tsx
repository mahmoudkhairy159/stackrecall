import { DocsPage } from 'fumadocs-ui/layouts/docs/page';
import Link from 'next/link';
import { getCategories } from '@/lib/catalog';
import { repoUrl } from '@/lib/shared';

export default function HomePage() {
  const categories = getCategories();

  return (
    <DocsPage full breadcrumb={{ enabled: false }} footer={{ enabled: false }}>
      <header className="max-w-3xl pt-4 md:pt-10">
        <h1 className="display-title">Software topics, written to be restudied</h1>
        <p className="mt-6 max-w-[62ch] text-lg text-fd-muted-foreground">
          Each topic explains why it matters, how it works and where it goes wrong, with a worked example. It ends with
          questions, so you find out what you still remember.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {categories[0] && (
            <Link href={categories[0].url} className="button-primary">
              Start with {categories[0].title}
            </Link>
          )}
          <a href={`${repoUrl}#add-a-topic`} className="button-secondary">
            Add a topic
          </a>
        </div>
      </header>

      <section className="mt-14 md:mt-20">
        <h2 className="text-3xl font-bold tracking-tight">All topics</h2>
        <ul className="mt-6 border-b">
          {categories.map((category) => (
            <li key={category.url} className="contents-row">
              <span className="contents-icon">{category.icon}</span>
              <div>
                <h3 className="text-xl font-bold">
                  <Link href={category.url} className="quiet-link">
                    {category.title}
                  </Link>
                </h3>
                <p className="mt-1 text-fd-muted-foreground">{category.description}</p>
              </div>
              <div className="space-y-3">
                {category.groups.map((group) => (
                  <div key={group.id}>
                    {group.title && <h4 className="font-semibold">{group.title}</h4>}
                    <ul className="flex flex-wrap gap-x-4">
                      {group.topics.map((topic) => (
                        <li key={topic.url}>
                          <Link href={topic.url} className="topic-link">
                            {topic.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </DocsPage>
  );
}

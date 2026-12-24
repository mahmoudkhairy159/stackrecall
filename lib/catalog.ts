import type { Folder, Node } from 'fumadocs-core/page-tree';
import type { ReactNode } from 'react';
import { source } from './source';

export type Topic = { url: string; title: ReactNode; description?: string; icon?: ReactNode };
export type Group = { id: string; title?: ReactNode; description?: string; topics: Topic[] };
export type Category = Topic & { groups: Group[]; count: number };

function toTopics(nodes: Node[]): Topic[] {
  return nodes.flatMap((node) => {
    if (node.type === 'folder') return toTopics(node.index ? [node.index, ...node.children] : node.children);
    if (node.type !== 'page') return [];
    return [
      {
        url: node.url,
        title: node.name,
        description: source.getNodePage(node)?.data.description,
        icon: node.icon,
      },
    ];
  });
}

function toCategory(folder: Folder): Category[] {
  if (!folder.index) return [];
  const [self] = toTopics([folder.index]);
  const loose = folder.children.filter((node) => node.type === 'page');
  const groups: Group[] = loose.length > 0 ? [{ id: 'topics', topics: toTopics(loose) }] : [];

  for (const node of folder.children) {
    if (node.type !== 'folder') continue;
    const topics = toTopics([node]);
    if (topics.length === 0) continue;
    groups.push({
      id: topics[0].url.split('/').at(-2) ?? topics[0].url,
      title: node.name,
      description: source.getNodeMeta(node)?.data.description,
      topics,
    });
  }

  return [{ ...self, groups, count: groups.reduce((sum, group) => sum + group.topics.length, 0) }];
}

/** Every top-level content folder, read from the page tree. Adding a folder adds a category. */
export function getCategories(): Category[] {
  return source.getPageTree().children.flatMap((node) => (node.type === 'folder' ? toCategory(node) : []));
}

export function getTopic(url: string): Topic | undefined {
  return getCategories()
    .flatMap((category) => [category, ...category.groups.flatMap((group) => group.topics)])
    .find((topic) => topic.url === url);
}

import Link from 'next/link';
import type { Topic } from '@/lib/catalog';

/** Joined tiles: a large icon over the topic name, sharing hairline borders. */
export function Tiles({ topics }: { topics: Topic[] }) {
  return (
    <ul className="topic-tiles not-prose">
      {topics.map((topic) => (
        <li key={topic.url}>
          <Link href={topic.url} title={topic.description}>
            {topic.icon}
            <span>{topic.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

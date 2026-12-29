import { pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

export const levels = ['beginner', 'intermediate', 'advanced'] as const;
export const templates = ['pattern', 'concept', 'guide', 'topic'] as const;

/** Front matter of every page. Topics and category index pages share it. */
export const topicSchema = pageSchema.extend({
  description: z.string().min(1),
  /** A Lucide icon name in PascalCase: https://lucide.dev/icons */
  icon: z.string().min(1),
  level: z.enum(levels).optional(),
  /** URLs of topics to study next, such as /design-patterns/behavioral/state */
  related: z.array(z.string().startsWith('/')).default([]),
  /** Category index pages only: which template and required sections its topics use. */
  template: z.enum(templates).optional(),
  /** Guide categories can omit the Further reading section. */
  furtherReading: z.boolean().optional(),
});

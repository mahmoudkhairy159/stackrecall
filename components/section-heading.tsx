import {
  BadgeQuestionMark,
  Ban,
  BookOpenText,
  Boxes,
  CircleAlert,
  Cog,
  CodeXml,
  Footprints,
  Lightbulb,
  Link2,
  type LucideIcon,
  MapPin,
  Quote,
  Scale,
  Store,
  Target,
  TriangleAlert,
} from 'lucide-react';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { ComponentProps } from 'react';

// Keyed by heading id. A heading that is not listed simply shows no icon.
const icons: Record<string, LucideIcon> = {
  intent: Quote,
  problem: CircleAlert,
  solution: Lightbulb,
  'real-world-analogy': Store,
  structure: Boxes,
  'php-example': CodeXml,
  definition: Quote,
  'key-points': Lightbulb,
  'when-to-use': Target,
  'when-not-to-use': Ban,
  'how-to-implement': Footprints,
  'pros-and-cons': Scale,
  'related-patterns': Link2,
  'in-one-line': Quote,
  'why-it-matters': MapPin,
  'how-it-works': Cog,
  example: CodeXml,
  'trade-offs': Scale,
  'common-mistakes': TriangleAlert,
  'quick-recall': BadgeQuestionMark,
  'further-reading': BookOpenText,
};

export function SectionHeading(props: ComponentProps<'h2'>) {
  const Heading = defaultMdxComponents.h2;
  const Icon = props.id ? icons[props.id] : undefined;
  if (!Icon) return <Heading {...props} />;
  return (
    <div className="section-heading">
      <Icon aria-hidden="true" />
      <Heading {...props} />
    </div>
  );
}

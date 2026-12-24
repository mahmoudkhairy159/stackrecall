import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

/** One self-test question. The answer stays hidden until the reader opens it. */
export function Recall({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="recall">
      <summary>
        <ChevronRight aria-hidden="true" />
        <span>{q}</span>
      </summary>
      <div>{children}</div>
    </details>
  );
}

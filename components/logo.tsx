/** Three stacked study cards, the front one marked as remembered. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <path d="M9 4h14a2 2 0 0 1 2 2v2H7V6a2 2 0 0 1 2-2Z" fill="#f4bd50" opacity=".45" />
      <path d="M7 9h18a2 2 0 0 1 2 2v2H5v-2a2 2 0 0 1 2-2Z" fill="#f4bd50" opacity=".72" />
      <rect x="3" y="14" width="26" height="15" rx="2.5" fill="#f4bd50" />
      <path d="m11 21.5 3.6 3.5 6.6-7" stroke="#0c3f3e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

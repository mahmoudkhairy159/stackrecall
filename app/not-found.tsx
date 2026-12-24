import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-1 flex-col justify-center px-6 py-24">
      <h1 className="text-4xl font-bold tracking-tight">That topic isn’t here</h1>
      <p className="mt-4 text-fd-muted-foreground">The address may have changed, or the topic hasn’t been written yet.</p>
      <Link href="/" className="button-primary mt-8 self-start">
        See all topics
      </Link>
    </main>
  );
}

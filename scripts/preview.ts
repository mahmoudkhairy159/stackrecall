/** Serves the built site from out/ under the same path GitHub Pages uses. */
import { join, normalize } from 'node:path';

const base = '/stackrecall';
const out = join(import.meta.dir, '../out');

const server = Bun.serve({
  hostname: '127.0.0.1',
  port: Number(process.env.PORT ?? 4173),
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === '/' || pathname === base) return Response.redirect(`${base}/`);
    if (pathname.startsWith(`${base}/`)) {
      const target = normalize(join(out, decodeURIComponent(pathname.slice(base.length))));
      if (target.startsWith(out)) {
        const file = Bun.file(pathname.endsWith('/') ? join(target, 'index.html') : target);
        if (await file.exists()) return new Response(file);
        if (await Bun.file(join(target, 'index.html')).exists()) return Response.redirect(`${pathname}/`);
      }
    }
    return new Response(Bun.file(join(out, '404.html')), { status: 404 });
  },
});

console.log(`Preview: ${server.url}${base.slice(1)}/`);

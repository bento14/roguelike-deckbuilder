// serve.ts — tiny static server for local play: `bun serve.ts` then open
// http://localhost:8077/ (serves game/ as the web root, like the grader).
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, normalize } from 'node:path';

const root = join(import.meta.dir, 'game');
const types: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
};

Bun.serve({
  port: 8077,
  fetch(req) {
    const url = new URL(req.url);
    let path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
    if (path === '/' || path === '.') path = 'index.html';
    const file = join(root, path);
    if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
      return new Response('not found', { status: 404 });
    }
    const ext = path.slice(path.lastIndexOf('.'));
    return new Response(readFileSync(file), { headers: { 'content-type': types[ext] || 'application/octet-stream' } });
  },
});
console.log('Ashen Reliquary at http://localhost:8077/');

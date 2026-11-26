// DataNusa — tiny static server for app/ (development and screenshots only).
// Node 22 standard library only. Serves files under app/ at the server root.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP_DIR = resolve(join(fileURLToPath(new URL('.', import.meta.url)), 'app'));

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function portFromArgs(): number {
  const flag = process.argv.indexOf('--port');
  if (flag !== -1 && process.argv[flag + 1]) {
    const p = Number(process.argv[flag + 1]);
    if (Number.isInteger(p) && p > 0 && p < 65536) return p;
  }
  return 8080;
}

const server = createServer(async (req, res) => {
  try {
    const raw = decodeURIComponent(new URL(req.url ?? '/', 'http://127.0.0.1').pathname);
    const rel = raw === '/' ? 'index.html' : raw.replace(/^\//, '');
    const file = resolve(join(APP_DIR, normalize(rel)));
    if (!file.startsWith(APP_DIR + sep) && file !== APP_DIR) {
      res.writeHead(403, { 'content-type': 'text/plain' });
      res.end('forbidden');
      return;
    }
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  }
});

const port = portFromArgs();
server.listen(port, '127.0.0.1', () => {
  console.log(`DataNusa serving app/ at http://127.0.0.1:${port}/`);
});

// Local test server: serves the static files and runs api/*.js like Vercel does.
// Real keys: put them in your shell environment. Without keys: MOCK_AI=1 node dev-server.js
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const root = process.cwd(), port = +process.env.PORT || 3000;
createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    if (path.startsWith('/api/') && !path.includes('_')) {
      const mod = await import(join(root, 'api', path.slice(5).replace(/[^a-z-]/g, '') + '.js'));
      return await mod.default(req, res);
    }
    const file = normalize(join(root, path === '/' ? 'index.html' : path));
    if (!file.startsWith(root)) throw new Error('bad path');
    const buf = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' }); res.end(buf);
  } catch (e) { res.writeHead(404); res.end('Not found') }
}).listen(port, () => console.log('Kural for the World on http://localhost:' + port + (process.env.MOCK_AI ? ' (mock AI)' : '')));

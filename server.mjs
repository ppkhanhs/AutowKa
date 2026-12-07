import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = fileURLToPath(new URL('./dist/', import.meta.url));
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.zip': 'application/zip',
};

const port = Number(process.env.PORT || 4173);
createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path === '/api/academy') {
      const { default: academy } = await import('./api/academy.js');
      await academy(request, response);
      return;
    }
    const file = resolve(directory, '.' + (path === '/' ? '/index.html' : path));
    if (!file.startsWith(resolve(directory) + sep) || !(await stat(file)).isFile()) {
      response.writeHead(404).end('Không tìm thấy trang.');
      return;
    }
    response.writeHead(200, {'Content-Type': mime[extname(file)] ?? 'application/octet-stream'});
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).on('error', () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end('Không tìm thấy trang.');
  }
}).listen(port, '127.0.0.1', () => console.log(`Playwright Academy • http://localhost:${port}`));

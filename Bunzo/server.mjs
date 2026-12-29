import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
const types = {html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp'};
const port = Number(process.env.PORT || 5173);
createServer(async (req,res) => {
  const url = req.url.split('?')[0];
  const file = url === '/' ? 'index.html' : url.slice(1);
  const lenis = file==='node_modules/lenis/dist/lenis.min.js' || file==='node_modules/lenis/dist/lenis.css';
  if (lenis || /^(?:assets\/[\w-]+\.(?:svg|webp)|index\.html|[\w-]+\.(?:css|js))$/.test(file)) {
    try {
      const path = new URL(file,import.meta.url);
      const {size,mtimeMs} = await stat(path);
      const etag = '"'+size+'-'+mtimeMs+'"';
      res.setHeader('ETag',etag);
      res.setHeader('Cache-Control',file.startsWith('assets/')?'private, max-age=3600':'no-cache');
      if (req.headers['if-none-match']===etag) {
        res.writeHead(304);
        res.end();
        return;
      }
      const content = req.method==='HEAD' ? undefined : await readFile(path);
      res.writeHead(200,{'Content-Type':types[file.split('.').pop()], 'Content-Length':size});
      res.end(content);
      return;
    } catch {}
  }
  res.writeHead(404); res.end('Not found');
}).listen(port,'127.0.0.1',()=>console.log('Bunzo Burger is running at http://127.0.0.1:'+port+'/'));


import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../dist');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.mp4':'video/mp4','.woff2':'font/woff2','.ttf':'font/ttf','.json':'application/json'};
const port=Number(process.env.PORT||5180);
http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');let target=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(target!==root&&!target.startsWith(root+path.sep)){res.writeHead(403);res.end('Forbidden');return}const info=await fs.stat(target);if(info.isDirectory()){if(!u.pathname.endsWith('/')){res.writeHead(301,{Location:u.pathname+'/'+u.search});res.end();return}target=path.join(target,'index.html')}const file=await fs.readFile(target);res.writeHead(200,{'Content-Type':types[path.extname(target).toLowerCase()]||'application/octet-stream'});res.end(file)}catch{res.writeHead(404);res.end('Not found')}}).listen(port,'127.0.0.1',()=>console.log('Showcase: http://localhost:'+port));
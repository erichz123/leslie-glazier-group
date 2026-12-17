// Local read-only replica of the saved original site, for visual comparison: http://localhost:4400
import http from 'http';import fs from 'fs';import path from 'path';
const T={'.css':'text/css','.js':'text/javascript','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.mp4':'video/mp4','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.avif':'image/avif'};
http.createServer((q,r)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname);
 let f=p.startsWith('/wp-content/uploads/')?'_source/uploads/'+p.slice(20):p.startsWith('/wp-content/')?'_source/theme/'+p.slice(12):p.startsWith('/wp-includes/')?'_source'+p:'_source/html'+p.replace(/\/?$/,'/')+'index.html';
 if(p.includes('..')||!fs.existsSync(f)){r.writeHead(404);return r.end()}
 const x=path.extname(f);r.writeHead(200,{'content-type':T[x]||'application/octet-stream'});
 if(x==='.html')return r.end(fs.readFileSync(f,'utf8').replace(/https:\/\/leslieglaziergroup\.(com|us12\.cdn-alpha\.com)/g,''));
 fs.createReadStream(f).pipe(r)}).listen(4400,'127.0.0.1');

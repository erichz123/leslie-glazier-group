import fs from 'fs';import path from 'path';
const H='https://leslieglaziergroup.com';const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
const s=new Set();for(const f of walk('_source/html'))for(const m of fs.readFileSync(f,'utf8').matchAll(/https:\/\/leslieglaziergroup\.com(\/wp-content\/(?:themes|plugins)\/[^"'?)\s]+)/g))s.add(m[1]);
const l=[...s];const done=new Set();
while(l.length){const p=l.pop();if(done.has(p))continue;done.add(p);const r=await fetch(H+p);if(!r.ok){console.log(r.status,p);continue}const b=Buffer.from(await r.arrayBuffer());const f='_source/theme'+p.replace('/wp-content','');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b);console.log(b.length,p);
 if(p.endsWith('.css'))for(const m of b.toString().matchAll(/url\(\s*["']?([^"')]+)/g)){if(/^data:|^#/.test(m[1]))continue;const u=new URL(m[1],H+p);if(u.origin===H)l.push(u.pathname);else console.log('EXT',u.href)}}

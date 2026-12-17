// After a build: verify every internal link, image and asset in dist resolves, and that every original URL exists
import fs from 'fs';import path from 'path';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
const files=new Set(walk('dist').map(f=>f.slice(4)));const ok=p=>{p=decodeURIComponent(p.split(/[?#]/)[0]);return files.has(p)||files.has(p.replace(/\/?$/,'/index.html'))};
const bad={};let pages=0,h1={};
for(const f of files){if(!f.endsWith('.html'))continue;pages++;const h=fs.readFileSync('dist'+f,'utf8');if(/http-equiv="refresh"/.test(h))continue;
 for(const m of h.matchAll(/(?:href|src)="(\/[^"]*)"/g))if(!ok(m[1].replace(/&amp;/g,'&').replace(/&#38;/g,'&')))(bad[m[1]]??=[]).push(f);
 for(const m of h.matchAll(/srcset="([^"]+)"/g))for(const s of m[1].split(', '))if(!ok(s.split(' ')[0]))(bad[s]??=[]).push(f);
 const n=(h.match(/<h1\b/g)||[]).length;if(n!==1)h1[f]=n;for(const m of h.matchAll(/(media:[^"]{0,60}|cdn-alpha|wp-content|href="#")/g))(bad['LEFT '+m[1]]??=[]).push(f)}
console.log('pages',pages,'| broken:',Object.entries(bad).map(([k,v])=>k+' ×'+v.length+' '+v[0]).slice(0,30),'| h1≠1:',Object.entries(h1).slice(0,10));
if(fs.existsSync('_source/crawl.json')){const c=JSON.parse(fs.readFileSync('_source/crawl.json'));console.log('original URLs without a page:',Object.entries(c).filter(([u,v])=>(v.s==200||v.s==301)&&!u.includes('?')&&!ok(new URL(u).pathname)).map(([u])=>new URL(u).pathname).join(' '))}

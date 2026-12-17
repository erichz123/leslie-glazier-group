// Crawl rendered HTML for every public URL (API list + discovered internal links)
import fs from 'fs';import path from 'path';
const H='https://leslieglaziergroup.com';const r=f=>JSON.parse(fs.readFileSync(`_source/api/${f}.json`));
const norm=u=>{try{const x=new URL(u,H);if(!/(^|\.)leslieglaziergroup\.(com|us12\.cdn-alpha\.com)$/.test(x.hostname))return null;if(/wp-(content|json|admin|includes|login)|\/feed\/|xmlrpc|\.(jpg|jpeg|png|webp|pdf|mp4|svg|gif)$/i.test(x.pathname))return null;if(x.search&&!/^\?(paged?)=/.test(x.search))return null;return H+x.pathname.replace(/\/*$/,'/')+x.search}catch{return null}};
const q=new Set();for(const t of['pages','posts','properties','neighbourhoods','categories','tags','vendor_category','property_tags'])for(const p of r(t)){const n=norm(p.link);n&&q.add(n)}
const list=[...q],res={};let i=0;
async function w(){while(i<list.length){const u=list[i++];try{const x=await fetch(u,{redirect:'manual'});res[u]={s:x.status,loc:x.headers.get('location')||undefined};
 if(x.headers.get('location')){const n=norm(x.headers.get('location'));if(n&&!q.has(n)){q.add(n);list.push(n)}continue}
 const h=await x.text();if(x.status==200){const p=decodeURIComponent(new URL(u).pathname).replace(/[^a-zA-Z0-9\/_-]/g,'_');const f='_source/html'+p+(new URL(u).search.replace(/\W/g,'_'))+'index.html';fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,h);
 for(const m of h.matchAll(/<a\b[^>]*href=["']([^"'#]+)/g)){const n=norm(m[1].replace(/&amp;|&#038;/g,'&'));if(n&&!q.has(n)&&list.length<900){q.add(n);list.push(n);res[n]={from:u}}}}}catch(e){res[u]={s:'ERR '+e.message}}}}
await Promise.all([w(),w(),w(),w()]);
fs.writeFileSync('_source/crawl.json',JSON.stringify(res,null,1));
const c={};for(const v of Object.values(res))c[v.s]=(c[v.s]||0)+1;console.log(list.length,c);

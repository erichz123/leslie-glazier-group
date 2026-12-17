// Download every referenced upload to public/uploads (resumable)
import fs from 'fs';import path from 'path';
const l=JSON.parse(fs.readFileSync('_source/uploads.json'));let i=0,n=0,bytes=0;const bad=[];
async function w(){while(i<l.length){const p=l[i++];const f='public'+decodeURIComponent(p.replace('/wp-content',''));if(fs.existsSync(f)){n++;continue}
 try{const r=await fetch('https://leslieglaziergroup.com'+p);const ct=r.headers.get('content-type')||'';if(!r.ok||/html/.test(ct)){bad.push(r.status+' '+ct+' '+p);continue}
 const b=Buffer.from(await r.arrayBuffer());fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b);n++;bytes+=b.length}catch(e){bad.push(e.message+' '+p)}}}
await Promise.all(Array.from({length:6},w));console.log('ok',n,(bytes/1e6|0)+'MB','bad',bad.length);fs.writeFileSync('_source/uploads-failed.json',JSON.stringify(bad,null,1));console.log(bad.slice(0,15).join('\n'));

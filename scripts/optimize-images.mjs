// _source/uploads (originals) -> public/media/**.webp at up to 1920px + 800px; writes src/data/images.json manifest
import fs from 'fs';import path from 'path';import sharp from 'sharp';
sharp.cache(false);
const S='_source/uploads',O='public/media';const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
const strip=x=>x.replace(/-\d+x\d+(?=\.\w+$)/,'');const g={};
for(const f of walk(S)){const k=strip(f.slice(S.length+1));(g[k]??=[]).push(f)}
const man=fs.existsSync('src/data/images.json')?JSON.parse(fs.readFileSync('src/data/images.json')):{},bad=[];const keys=Object.keys(g);let i=0;
async function w(){while(i<keys.length){const k=keys[i++];if(man[k])continue;const ext=path.extname(k).slice(1).toLowerCase();
 const big=g[k].find(f=>f.slice(S.length+1)===k)||g[k].map(f=>[f,fs.statSync(f).size]).sort((a,b)=>b[1]-a[1])[0][0];
 const safe=k.replace(/[^\w./-]/g,'_');
 try{if(ext==='svg'||ext==='mp4'){const o=`${O}/${safe}`;fs.mkdirSync(path.dirname(o),{recursive:true});fs.copyFileSync(big,o);man[k]={src:'/media/'+safe};continue}
 const base=safe.replace(/\.\w+$/,'')+'-'+ext;const buf=fs.readFileSync(big);const m=await sharp(buf).rotate().toBuffer({resolveWithObject:true});const W=m.info.width,H=m.info.height;
 const lw=Math.min(W,1920);const o=`${O}/${base}.webp`;fs.mkdirSync(path.dirname(o),{recursive:true});
 await sharp(m.data).resize({width:lw}).webp({quality:78}).toFile(o);const e={src:`/media/${base}.webp`,w:lw,h:Math.round(H*lw/W)};
 if(W>900){await sharp(m.data).resize({width:800}).webp({quality:74}).toFile(`${O}/${base}-800.webp`);e.sm=`/media/${base}-800.webp`}
 man[k]=e}catch(x){bad.push(k+' '+x.message)}}}
await Promise.all(Array.from({length:6},w));fs.writeFileSync('src/data/images.json',JSON.stringify(man));console.log(Object.keys(man).length,'images; failed:',bad);

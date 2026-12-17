// node scripts/shots.mjs <baseUrl> <outDir> [width] [path...]
import {chromium} from 'playwright-core';import fs from 'fs';
const [,,base,out,w='1440',...ps]=process.argv;
const paths=ps.length?ps:['','about-leslie-glazier/','contact/','neighborhoods/','featured-properties/','blog/','sellers/','buyers/','leslies-trusted-vendors/','lincoln-park/','200-w-grand-ave-1501/','how-to-win-in-a-multiple-offer-situation-in-chicago-and-the-north-shore/','category/buying/'];
fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'chrome'}).catch(()=>chromium.launch({channel:'msedge'}));
const p=await b.newPage({viewport:{width:+w,height:900}});
p.on('pageerror',e=>console.log('  JSERR',e.message));p.on('response',r=>{if(r.status()>=400)console.log('  ',r.status(),r.url())});
for(const x of paths){const n=(x.split('/').filter(Boolean).join('_')||'home').slice(0,40);
 await p.goto(base.replace(/\/$/,'')+'/'+x,{waitUntil:'load',timeout:90000}).catch(e=>console.log(x,e.message));
 await p.addStyleTag({content:'[data-aos]{opacity:1!important;transform:none!important}.img-slide::after{display:none!important}'});
 await p.evaluate(async()=>{document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');for(let y=0;y<Math.min(document.body.scrollHeight,20000);y+=500){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,80))}scrollTo({top:0,behavior:'instant'});await Promise.race([Promise.all([...document.images].map(i=>i.decode().catch(()=>0))),new Promise(r=>setTimeout(r,6000))]);await new Promise(r=>setTimeout(r,700))});
 const h=await p.evaluate(()=>[document.documentElement.scrollHeight,document.documentElement.scrollWidth]);
 await p.screenshot({path:`${out}/${n}.png`,fullPage:true,clip:{x:0,y:0,width:+w,height:Math.min(h[0],12000)}});console.log(n,h.join('x'));}
await b.close();

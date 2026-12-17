// Record the order of the original "Load More" list -> _source/property-order.json
import fs from 'node:fs';import {load} from 'cheerio';
const U='https://leslieglaziergroup.com';const r=await fetch(U+'/featured-properties/');const h=await r.text();
const nonce=h.match(/nonce:\s*'([^']+)'/)?.[1];if(!r.ok||!nonce){console.log('stopped',r.status,'no token');process.exit(1)}
const grab=x=>{const $=load(x);return $('.featured-properties-section__address a, .thumbnail a').map((i,a)=>$(a).attr('href')).get().map(u=>u.replace(U,'').replace(/\//g,''))};
const order=[...new Set(grab(load(h)('#featured-properties-list').html()||''))];
for(let page=2;page<40;page++){const q=await fetch(U+'/wp-admin/admin-ajax.php',{method:'POST',body:new URLSearchParams({action:'lg_load_more_properties',nonce,page,price_range:'',beds_baths:'',neighborhood:'',property_type:''})});
 const b=(await q.text()).trim();if(!q.ok){console.log('page',page,'status',q.status,b.slice(0,80));break}if(!b)break;const g=[...new Set(grab(b))];if(!g.length){console.log('page',page,'unexpected',b.slice(0,120));break}for(const s of g)if(!order.includes(s))order.push(s);await new Promise(r=>setTimeout(r,400))}
fs.writeFileSync('_source/property-order.json',JSON.stringify(order,null,1));
const have=JSON.parse(fs.readFileSync('src/data/properties.json')).map(p=>p.slug);
console.log('order',order.length,'ours',have.length,'missing from list',have.filter(s=>!order.includes(s)),'unknown',order.filter(s=>!have.includes(s)));

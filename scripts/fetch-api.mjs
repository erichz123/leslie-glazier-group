import fs from 'fs';
const U='https://leslieglaziergroup.com', O='_source/api/';
const types=await (await fetch(U+'/wp-json/wp/v2/types')).json();
fs.writeFileSync(O+'types.json',JSON.stringify(types,null,1));
const tax=await (await fetch(U+'/wp-json/wp/v2/taxonomies')).json();
const bases=[...Object.values(types),...Object.values(tax)].map(t=>t.rest_base).filter(b=>b&&!b.includes('(')&&!/^(templates|template-parts|global-styles|navigation|font-families|blocks|menu-items)/.test(b));
for(const b of [...new Set(bases)]){
  let all=[],p=1,n=1,st;
  do{const r=await fetch(`${U}/wp-json/wp/v2/${b}?per_page=100&page=${p}`);st=r.status;if(!r.ok)break;n=+r.headers.get('x-wp-totalpages')||1;all.push(...await r.json());p++;}while(p<=n);
  fs.writeFileSync(O+b+'.json',JSON.stringify(all));
  console.log(b,st,all.length);
}

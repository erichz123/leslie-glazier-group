// Posts/properties whose cover the API did not expose: read it from the saved rendered page instead. Run after extract.mjs
import fs from 'fs';import * as ch from 'cheerio';
const m=JSON.parse(fs.readFileSync('src/data/images.json'));const key=u=>decodeURIComponent((u||'').split('/wp-content/uploads/')[1]||'').replace(/-\d+x\d+(?=\.\w+$)/,'');
const list=ch.load(fs.readFileSync('_source/html/featured-properties/index.html','utf8'));
for(const [f,sel] of [['posts','.post-thumbnail img'],['properties',null]]){const d=JSON.parse(fs.readFileSync(`src/data/${f}.json`));let n=0;const no=[];
 for(const p of d){if(m[p.image])continue;const k=sel?key(ch.load(fs.readFileSync(`_source/html/${p.slug}/index.html`,'utf8'))(sel).first().attr('src')):key(list(`a[href*="/${p.slug}/"] img`).attr('src'));if(m[k]){p.image=k;n++}else no.push(p.slug+':'+k)}
 fs.writeFileSync(`src/data/${f}.json`,JSON.stringify(d,null,1));console.log(f,'filled',n,'still none',no)}

// Excerpts straight from the API, trimming only a trailing [...]
{const api=JSON.parse(fs.readFileSync('_source/api/posts.json'));const d=JSON.parse(fs.readFileSync('src/data/posts.json'));
for(const p of d)p.excerpt=ch.load(api.find(a=>a.slug===p.slug).excerpt.rendered).text().replace(/\s+/g,' ').trim().replace(/\s*\[(…|\.\.\.)\]$/,'…');fs.writeFileSync('src/data/posts.json',JSON.stringify(d,null,1))}

// Same order as the original "Load More" list (see fetch-property-order.mjs)
if(fs.existsSync('_source/property-order.json')){const o=JSON.parse(fs.readFileSync('_source/property-order.json'));const d=JSON.parse(fs.readFileSync('src/data/properties.json'));
d.sort((a,b)=>o.indexOf(a.slug)-o.indexOf(b.slug));fs.writeFileSync('src/data/properties.json',JSON.stringify(d,null,1))}

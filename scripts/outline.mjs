// compact markup outline of a saved page, without header/footer
import fs from 'fs';import * as ch from 'cheerio';
const [,,s,max='14000',sel]=process.argv;const $=ch.load(fs.readFileSync(`_source/html/${s}/index.html`,'utf8'));
$('header.header-section,footer,script,style,link,noscript').remove();$('*').contents().filter((_,n)=>n.type==='comment').remove();$('[srcset]').removeAttr('srcset sizes');$('img').removeAttr('loading decoding width height fetchpriority');$('svg').replaceWith('<svg/>');
const h=(sel?$(sel).toArray().map(e=>$.html(e)).join('\n'):$('body').html()).replace(/https:\/\/leslieglaziergroup\.(com|us12\.cdn-alpha\.com)/g,m=>m.includes('cdn')?'~STG':'~').replace(/\/wp-content\/uploads/g,'/UP').replace(/\s+/g,' ').replace(/> </g,'><');
console.log('##',s,h.length);console.log(h.slice(0,+max));

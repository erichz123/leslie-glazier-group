// _source (saved site) -> src/data/*.json : clean structured content used by the Astro pages
import fs from 'fs';import * as ch from 'cheerio';
const r=f=>JSON.parse(fs.readFileSync('_source/api/'+f+'.json'));const L=s=>ch.load(fs.readFileSync(`_source/html/${s}/index.html`,'utf8'));
const W=(n,d)=>{fs.writeFileSync(`src/data/${n}.json`,JSON.stringify(d,null,1));console.log(n,Array.isArray(d)?d.length:Object.keys(d).length)};
const t=s=>(s||'').replace(/\s+/g,' ').trim();const txt=h=>t(ch.load('<i>'+h+'</i>')('i').first().text());
const crawl=JSON.parse(fs.readFileSync('_source/crawl.json'));const unknown={};
const ORG=/^https?:\/\/(www\.)?leslieglaziergroup\.(com|us12\.cdn-alpha\.com)/;
const strip=x=>x.replace(/-\d+x\d+(?=\.\w+$)/,'');
const key=u=>{const m=(u||'').match(/\/wp-content\/uploads\/([^?#]+)/);return m?strip(decodeURIComponent(m[1])):null};
const bg=$=>key(($('.home-banner-section').attr('style')||'').match(/url\(['"]?([^'")]+)/)?.[1]);
const MOVED={'/divorce-real-estate-taxes-what-homeowners-should-know/':'/divorce-real-estate-taxes-what-homeowners-should-know-2/','/divorce-real-estate/':'/divorce-real-estate-taxes-what-homeowners-should-know-2/','/chicago/uptown/':'/uptown/','/chicago/rogers-park/':'/rogers-park/','/divorce-re-guide/':'/divorce-real-estate-taxes-what-homeowners-should-know-2/','/neighborhood-guides/':'/neighborhoods/','/all-areas/':'/neighborhoods/','/gold-coast-streeterville/':'/gold-coast/','/river-north-river-west/':'/river-north/','/loop-south-loop/':'/the-loop/','/west-loop-west-town/':'/west-loop-fulton-market/','/andersonville-edgewater/':'/andersonville/','/lincoln-square-ravenswood/':'/lincoln-square/','/bucktown-wicker-park/':'/bucktown/','/buyer-estimate/':'/buyers/','/lifestyle-search/':'/buyers/','/sell-your-home/':'/sellers/','/sellers-guide/':'/sellers/','/staging-checklist/':'/sellers/','/staging/':'/sellers/'};
const href=h=>{if(!h)return h;const k=key(h);if(k&&(ORG.test(h)||h.startsWith('/')))return 'media:'+k;if(!ORG.test(h)&&!h.startsWith('/'))return h;
 let p=h.replace(ORG,'')||'/';const [pp,hash]=p.split('#');p=pp.split('?')[0].replace(/\/*$/,'/');if(MOVED[p])return MOVED[p];
 const c=crawl['https://leslieglaziergroup.com'+p];if(!c||c.s!==200)(unknown[p]??=0,unknown[p]++);return p+(hash?'#'+hash:'')};
// rich text: drop WP wrappers, inline styles and junk attributes
const clean=h=>{const $=ch.load(h||'',null,false);$('script,style,link,meta').remove();$('*').contents().filter((_,n)=>n.type==='comment').remove();
 $('*').each((_,e)=>{const keep={a:['href','target','rel'],img:['src','alt'],iframe:['src','title','allow','allowfullscreen'],time:['datetime'],ol:['start'],td:['colspan','rowspan'],th:['colspan','rowspan']}[e.name]||[];const al=e.attribs.style?.match(/text-align:\s*(center|right)/)?.[1];for(const a of Object.keys(e.attribs))if(!keep.includes(a))delete e.attribs[a];if(al)e.attribs.style='text-align:'+al});
 for(let i=0;i<9;i++)$('div,section,span,font').each((_,e)=>{const x=$(e);if(e.attribs.style)return;if(e.name==='span'||e.name==='font'){x.replaceWith(x.contents());return}
  if(x.children('p,div,section,h1,h2,h3,h4,h5,h6,ul,ol,figure,blockquote,iframe,table,article').length||!x.contents().length)x.replaceWith(x.contents())});
 $('div').each((_,e)=>{e.name='p'});$('h1').each((_,e)=>{e.name='h2'});
 $('a[href]').each((_,e)=>{e.attribs.href=href(e.attribs.href);if(/^https?:/.test(e.attribs.href)){e.attribs.target='_blank';e.attribs.rel='noopener'}});
 $('img').each((_,e)=>{const k=key(e.attribs.src);if(k)e.attribs.src='media:'+k});
 $('iframe').each((_,e)=>{e.attribs.loading='lazy';e.attribs.title||='Embedded content'});
 $('p,h2,h3,h4,h5,h6').each((_,e)=>{const x=$(e);if(!x.text().replace(/[\s ]/g,'')&&!x.find('img,iframe').length)x.remove()});
 return $.html().replace(/\n{2,}/g,'\n').trim()};
const rich=($,s)=>{const e=s.first();return e.length?clean(e.html()):''};
const media=Object.fromEntries(r('media').map(m=>[m.id,key(m.source_url)]));

// --- properties
const tags=Object.fromEntries(r('property_tags').map(x=>[x.id,txt(x.name)]));
W('properties',r('properties').map(p=>{const $=L(p.slug);const d=$('.property-info-section__detail').toArray().map(e=>t($(e).text())).filter(x=>x&&x!=='-');
 const sq=d.find(x=>/sq/i.test(x));const n=+(sq||'').replace(/[^\d.]/g,'');
 return{slug:p.slug,title:txt(p.title.rendered),date:p.date,status:p.property_tags.map(i=>tags[i]).join(', '),price:t($('.property-info-section__price').text()).replace(/^-$/,''),beds:d.find(x=>/bed/i.test(x))||'',baths:d.find(x=>/bath/i.test(x))||'',sqft:n>=200?sq:'',rawDetails:d,
 image:media[p.featured_media]||null,gallery:$('.property-gallery-section__link').toArray().map(e=>key($(e).attr('href'))).filter(Boolean),
 label:t($('.about-home-section .sm-title').text()),description:rich($,$('.about-home-section .text')),floorPlans:$('.property-amenities-section__image').toArray().map(e=>key($(e).attr('src'))).filter(Boolean)}}));

// --- neighborhoods (with index-page blurbs and groups)
const N=L('neighborhoods');const card={};N('.neighborhood-section').each((i,s)=>N(s).find('.neighborhood-section__card').each((j,c)=>{const a=N(c).find('a').first();card[a.attr('href').replace(ORG,'').replace(/\//g,'')]={group:i?'north-shore':'chicago',order:j,blurb:t(N(c).find('p').text()),image:key(N(c).find('img').attr('src'))}}));
W('neighborhoods',r('neighbourhoods').map(n=>{const $=L(n.slug);return{slug:n.slug,title:txt(n.title.rendered),...card[n.slug],hero:bg($),intro:rich($,$('.post-excerpt')),gallery:$('.neighborhood-gallery-item img').toArray().map(e=>key($(e).attr('src'))).filter(Boolean),map:$('.neighborhood-map iframe').attr('src')||''}}));

// --- posts
const cats=r('categories'),tg=r('tags');W('categories',cats.map(c=>({id:c.id,slug:c.slug,name:txt(c.name),count:c.count})));W('tags',tg.map(c=>({id:c.id,slug:c.slug,name:txt(c.name),count:c.count})));
W('posts',r('posts').map(p=>({slug:p.slug,title:txt(p.title.rendered),date:p.date,modified:p.modified,categories:p.categories,tags:p.tags,image:media[p.featured_media]||null,excerpt:txt(p.excerpt.rendered).replace(/\s*\[?(…|&hellip;|\.\.\.)\]?.*$/,'…'),html:clean(p.content.rendered)})));

// --- vendors
const V=L('leslies-trusted-vendors');W('vendors',V('.vendor-panel').toArray().map(p=>({id:V(p).attr('id'),name:t(V(p).find('h4').first().text()),vendors:V(p).find('.vendor-detail-item').toArray().map(v=>({name:t(V(v).find('.vendor-detail-title').text()),rows:V(v).find('.vendor-detail-list').toArray().map(x=>{const l=t(V(x).find('strong').first().text()).replace(/:$/,'');const a=V(x).find('a');const val=t(V(x).text()).replace(/^[^:]*:\s*/,'');return{label:l,value:val,href:a.attr('href')}}),extra:V(v).children(':not(h5):not(.vendor-detail-list)').toArray().map(x=>V.html(x)).join('')}))})));

// --- marketing pages
const hero=$=>{const h=$('.home-banner-section');return{image:bg($),lines:h.find('.home-banner-section__content').children('.top-title,.main-title,.middle-title,.bottom-title').toArray().map(e=>({kind:$(e).attr('class').match(/(top|main|middle|bottom)-title/)[1],text:t($(e).text())})),description:rich($,h.find('.home-banner-section__description'))}};
const btn=($,a)=>a.length?{text:t(a.text()),href:a.attr('href')==='#'?'#':href(a.attr('href'))}:null;
const strat=($,s)=>$(s).find('.strategy-item').toArray().map(e=>{const d=$(e).find('.strategy-description').clone();const b=btn($,d.find('a.btn').first());const sold=rich($,d.find('.sold-text'));d.find('.sold-text,a.btn').remove();const u=d.find('ul');return{title:t($(e).find('.main-title').text()),html:clean(d.html()),button:b,sold,image:key($(e).find('img').attr('src'))}});
const faq=$=>({label:t($('.buyer-faq-section .sm-title').text()),title:t($('.buyer-faq-section .main-title').text()),items:$('.buyer-faq-section__item').toArray().map(e=>({q:t($(e).find('.buyer-faq-section__question').text()),a:rich($,$(e).find('.buyer-faq-section__answer'))}))});
const pres=$=>{const s=$('.presentation-section');return{label:t(s.find('.sm-title').text()),title:t(s.find('.main-title').first().text()),description:rich($,s.find('.resources-description')),cards:s.find('.presentation-card').toArray().map(e=>({title:t($(e).find('.presentation-title').text()),html:rich($,$(e).find('.presentation-description')),button:btn($,$(e).find('a.btn')),image:key($(e).find('img').attr('src'))}))}};
const pric=$=>{const s=$('.pricing-inner-section');const c=s.find('.pricing-inner-content');return{image:key(s.find('img').attr('src')),label:t(c.find('.sm-title').text()),titles:c.find('.main-title').toArray().map(e=>t($(e).text())),html:clean(c.children('p').toArray().map(e=>$.html(e)).join('')),button:btn($,c.find('a.btn')),stats:c.find('.state .item').toArray().map(e=>({num:t($(e).find('.num').text()),text:t($(e).find('.text').text())}))}};
const mkt=$=>{const s=$('.marketing-section');return{title:t(s.find('.main-title').text()),html:clean(s.find('p').toArray().map(e=>$.html(e)).join(''))}};
const cta=$=>{const s=$('.footer-cta');return s.length?{title:t(s.find('.main-title').text()),text:t(s.find('p').text()),button:btn($,s.find('a.btn'))}:null};
const stories=$=>$('.client-stories__slide').toArray().map(e=>({name:t($(e).find('.client-stories__author-name').text()),html:rich($,$(e).find('.client-stories__quote')),video:$(e).find('a[data-fancybox]').attr('href'),image:key($(e).find('.client-stories__video-image').attr('src'))}));
const P={};for(const s of['sellers','buyers']){const $=L(s);P[s]={hero:hero($),strategy:$('.strategy-section').toArray().map(x=>strat($,x)),marketing:mkt($),presentation:pres($),pricing:pric($),faq:faq($)}}
{const $=L('about-leslie-glazier');P.about={hero:hero($),pricing:pric($),marketing:mkt($),strategy:strat($,$('.strategy-section')),counter:$('.counter .box').toArray().map(e=>({num:t($(e).find('.num').text()),text:t($(e).find('.text').text())})),cta:cta($),footnote:t($('.footnot-section p').text())}}
for(const s of['contact','neighborhoods','featured-properties','blog','leslies-trusted-vendors']){const $=L(s);P[s]={hero:hero($),cta:cta($)}}
P.neighborhoods.map=undefined;P.contact.map=L('contact')('.lgg-map iframe').attr('src');P.contact.consent=t(L('contact')('.lgg-consent').text());
{const $=L('.');P.home={work:$('.work-item').toArray().map(e=>$(e).find('a').attr('href').replace(ORG,'').replace(/\//g,'')),stories:stories($),logos:$('.leslie-img').toArray().map(e=>({image:key($(e).find('img').attr('src')),full:key($(e).find('a').attr('href'))})),posts:$('.blog-card .blog-title').toArray().map(e=>$(e).attr('href').replace(ORG,'').replace(/\//g,''))};P.buyers.stories=stories(L('buyers'));P.buyers.storiesHead=[t(L('buyers')('.client-top .sm-title').text()),t(L('buyers')('.client-top .main-title').text())]}
W('pages',P);
// --- icons
const ic={};new Function('jQuery','o',fs.readFileSync('_source/theme/themes/leslieglaziergroup/assets/js/svg-icon.js','utf8').split('function svgIcon')[0]+';Object.assign(o,iconArray)')(null,ic);W('icons',ic);
// slugs must be unique across types since all live at the root
const all=[...r('posts'),...r('properties'),...r('neighbourhoods'),...r('pages')].map(x=>x.slug);console.log('dup slugs',all.filter((x,i)=>all.indexOf(x)!==i));console.log('unknown internal links',unknown);

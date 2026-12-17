// Fetch images referenced by src/data that were not on any crawled page (listed in _source/missing.json)
import fs from 'fs';import path from 'path';
const l=JSON.parse(fs.readFileSync('_source/missing.json'));let i=0,n=0;const gone=[];
async function w(){while(i<l.length){const k=l[i++];const r=await fetch('https://leslieglaziergroup.com/wp-content/uploads/'+encodeURI(k));if(!r.ok||!/image/.test(r.headers.get('content-type')||'')){gone.push(k);continue}const f='_source/uploads/'+k;fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));n++}}
await Promise.all([w(),w(),w(),w()]);console.log('fetched',n,'gone on the original too:',gone);

// side-by-side sheets: original left, rebuild right
import sharp from 'sharp';import fs from 'fs';const [,,w,...n]=process.argv;const S='_source/shots';fs.mkdirSync(S+'/pair',{recursive:true});
for(const x of n){const a=[];let H=0;for(const d of['orig','new']){const b=await sharp(`${S}/${d}-${w}/${x}.png`).resize({width:+w===390?390:700}).png().toBuffer({resolveWithObject:true});a.push(b);H=Math.max(H,b.info.height)}
 const W=a[0].info.width;await sharp({create:{width:W*2+20,height:H,channels:3,background:'#f0f'}}).composite([{input:a[0].data,left:0,top:0},{input:a[1].data,left:W+20,top:0}]).png().toFile(`${S}/pair/${x}-${w}.png`);console.log(x,H)}

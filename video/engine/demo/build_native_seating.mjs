// Review the retargeted Mama/Mihalych source-native seating and eight-phase walks.
import fs from 'node:fs';import path from 'node:path';import {loadProto} from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
const out=process.argv[2];if(!out)throw Error('usage: build_native_seating.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});const H=loadProto('./video/rigs/proto/0.1.0');
function figure(look,pose,uid,x,floor,scale){const ch={look,body:look==='mama'?'adult_f':'adult_m'},m=H.PROTO.measure(ch,pose),a=H.RIGS.proto({uid,pose,expr:'neutral',mouth:.2,t:1},ch);
 if(/NaN|Infinity|undefined/.test(a))throw Error(look+' '+pose+' invalid frame');
 const ids=[...a.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw Error('duplicate IDs '+look+' '+pose);
 for(const m of a.matchAll(/url\(#([^)]+)\)/g))if(!ids.includes(m[1]))throw Error('missing ID '+m[1]+' '+pose);
 return `<g transform="translate(${x},${floor-m.dim.floor*scale}) scale(${scale})">${a}</g>`;
}
let svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1500" height="850"><rect width="1500" height="850" fill="#e8e2d8"/>';
const seats=['stand','sit_front','sit_3q','sit_side','sit_side_crossed'];
for(const [row,look] of ['mama','mihalych'].entries())for(const [col,pose] of seats.entries()){
 const yes=pose==='stand'||H.LOOKS[look].poses[pose];svg+=`<text x="${col*300+12}" y="${row*425+26}" font-family="sans-serif" font-size="18" fill="#344452">${look} · ${pose}${yes?'':' (no source)'}</text>`;
 if(yes)svg+=figure(look,pose,'seat'+row+'_'+col,col*300+150,row*425+390,.88);
}
fs.writeFileSync(path.join(out,'seating.svg'),svg+'</svg>');
svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1760" height="680"><rect width="1760" height="680" fill="#e8e2d8"/>';
for(const [row,look] of ['mama','mihalych'].entries()){
 svg+=`<path d="M0,${row*340+320} H1760" stroke="#8e9286"/>`;
 for(let i=0;i<8;i++){svg+=`<text x="${i*220+12}" y="${row*340+25}" font-family="sans-serif" font-size="17" fill="#344452">${look} · phase ${i}</text>`;svg+=figure(look,'walk_f'+i,'walk'+row+'_'+i,i*220+110,row*340+320,.72);}
}
fs.writeFileSync(path.join(out,'walk.svg'),svg+'</svg>');console.log(out);

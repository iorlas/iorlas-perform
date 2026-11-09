// Render the reusable paper-family front/three-quarter/profile/mirrored-profile contract.
import fs from 'node:fs';import path from 'node:path';import {loadProto} from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
const out=process.argv[2];if(!out)throw Error('usage: build_generic_views.mjs OUTPUT.svg');
const H=loadProto('./video/rigs/proto/0.1.0'),views=['stand','stand_3q','stand_side','stand_side'],looks=[
 {look:'paper',hairStyle:'short',glasses:'round'},
 {look:'hooded',top:'#30383c',hoodC:'#202730',skin:'#b8b2a1',eyes:'pits'},
 {look:'monster',skin:'#71815b',hairStyle:'bald',mon:{horns:.6,eyes:2,fangs:true,spots:'#455437',brow:true,claws:true}}];
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1020"><rect width="1440" height="1020" fill="#e8e2d8"/>';
for(const [row,ch] of looks.entries())for(const [col,pose] of views.entries()){
 const p=H.PROTO.resolvePose(ch,pose,col===3?{face:-1}:{}),x=col*360+180,y=row*340+78,scale=.6;
 svg+=`<text x="${col*360+15}" y="${row*340+26}" font-family="sans-serif" font-size="18" fill="#344452">${ch.look} · ${col===3?'profile left':pose}</text><g transform="translate(${x},${y}) scale(${scale})">${H.RIGS.proto({uid:row+'_'+col,pose:p,expr:'neutral',mouth:.3,t:1},ch)}</g>`;
}
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,svg+'</svg>');

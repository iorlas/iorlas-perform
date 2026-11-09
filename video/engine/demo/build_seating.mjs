// node video/engine/demo/build_seating.mjs OUT_DIR
// Chairs are fitted to knee/hip geometry to inspect the seated silhouette and contact points.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
import {verifyRigs,RIGS_ROOT} from '../src/stage.mjs';
const out=process.argv[2];if(!out)throw Error('usage: build_seating.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});
const rig=path.join(RIGS_ROOT,'proto/0.1.0'),man=verifyRigs(['proto@0.1.0'])[0].manifest,context=vm.createContext({window:{}});
for(const f of [man.module.file,...man.module.also])vm.runInContext(fs.readFileSync(path.join(rig,f),'utf8'),context);
const H=context.window.HF;
const txt=(x,y,s,size=19)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="sans-serif" font-size="${size}" fill="#344452">${s}</text>`;
const wrap=(w,h,b)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#e8e2d8"/>${b}</svg>`;
function chair(G,floor,side=false){
 const A=G.A,hip=A.pelvis[1],knees=(A.kn_L[1]+A.kn_R[1])/2,back=hip+5,front=knees+7,w=Math.max(G.shHalf+14,34),top=hip-G.torso*.65,c='#747f80',edge='#505e63',seat='#b28b5c';
 if(side){
  const rear=Math.min(A.hip_L[0],A.hip_R[0])-10,fore=Math.max(A.kn_L[0],A.kn_R[0])+11;
  return `<path d="M${rear},${top} L${rear},${floor} M${fore-5},${front} L${fore-5},${floor} M${rear},${floor-25} H${fore-5}" stroke="${edge}" stroke-width="5" fill="none"/><rect x="${rear-5}" y="${top+6}" width="9" height="${hip-top-15}" rx="3" fill="${c}"/><path d="M${rear-8},${back} L${fore+3},${front-4} V${front+3} L${rear-8},${back+7}Z" fill="${seat}"/>`;
 }
 return `<path d="M${-w+5},${top} V${floor} M${w-5},${top} V${floor} M${-w+5},${floor-22} H${w-5}" stroke="${edge}" stroke-width="5" fill="none"/><rect x="${-w}" y="${top+7}" width="${2*w}" height="${hip-top-19}" rx="7" fill="${c}"/><path d="M${-w+2},${back} H${w-2} L${w+5},${front} H${-w-5}Z" fill="${seat}"/><path d="M${-w-5},${front} H${w+5} V${front+6} H${-w-5}Z" fill="#947046"/><path d="M${-w+1},${front+5} L${-w-2},${floor} M${w-1},${front+5} L${w+2},${floor}" stroke="${edge}" stroke-width="6"/>`;
}
const samples=[['paper','sit'],['vadik','sit'],['palych','sit'],['kristina','sit_front'],['paper','slump_sit'],['vadik','slump_sit'],['palych','slump_sit'],['kristina','slump_sit']];
let b=txt(800,32,'Seated poses with chairs',26),metrics=[];
for(const[i,[look,pose]]of samples.entries()){
 const ch={look,body:['paper','kristina'].includes(look)?'adult_f':'adult_m',style:'real',hands:'fingers',top:'#567586',skin:'#d9b49a'},p=H.PROTO.resolvePose(ch,pose),G=H.PROTO.geometry(ch,p),m=H.PROTO.measure(ch,pose);G.pose=p;
 const sc=Math.min(1.25,325/(m.dim.floor+100)),x=i%4*400+200,base=Math.floor(i/4)*460+440,y=base-m.dim.floor*sc;
 b+=txt(x,Math.floor(i/4)*460+67,look+' · '+pose)+`<path d="M${x-150},${base} H${x+150}" stroke="#a1a594"/><g transform="translate(${x},${y}) scale(${sc})">${chair(G,m.dim.floor)}${H.RIGS.proto({uid:'seat'+i,pose,expr:'neutral'},ch)}</g>`;
 metrics.push({look,pose,seatBack:G.torso+5,seatFront:(G.A.kn_L[1]+G.A.kn_R[1])/2+7,floor:m.dim.floor});
}
fs.writeFileSync(path.join(out,'seating.svg'),wrap(1600,945,b));
b=txt(800,32,'Original seated views with chairs · Kristina / friend',26);
for(const[i,pose]of ['sit_front','sit_3q','sit_side','sit_side_crossed'].entries())for(let row=0;row<2;row++){
 const look=row?'friend':'kristina',ch={look,body:'adult_f'},p=H.PROTO.resolvePose(ch,pose),G=H.PROTO.geometry(ch,p),m=H.PROTO.measure(ch,pose),sc=Math.min(1.25,325/(m.dim.floor+100)),x=i*400+200,base=row*460+440,y=base-m.dim.floor*sc;G.pose=p;
 b+=txt(x,row*460+67,look+' · '+pose)+`<path d="M${x-150},${base} H${x+150}" stroke="#a1a594"/><g transform="translate(${x},${y}) scale(${sc})">${chair(G,m.dim.floor,pose.includes('side'))}${H.RIGS.proto({uid:'view'+row+i,pose,expr:'neutral'},ch)}</g>`;
}
fs.writeFileSync(path.join(out,'seating-views.svg'),wrap(1600,945,b));fs.writeFileSync(path.join(out,'contact.json'),JSON.stringify(metrics,null,2));
console.log(JSON.stringify({out,samples:samples.length+8,chair:'fitted to hip and knee geometry; no preview pose overrides'}));

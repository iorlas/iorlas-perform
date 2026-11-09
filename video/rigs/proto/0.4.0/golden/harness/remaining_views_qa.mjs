// Unchanged view heads against immutable source parts. Mama profile is intentionally refined; profile behavior has separate regressions.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath}from 'node:url';import{loadProto}from './load.mjs';
const rig=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.resolve(rig,'../../../..'),out=process.argv[2];
if(!out)throw Error('usage: remaining_views_qa.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});const H=loadProto(rig),f=x=>Math.round(x*10)/10;
function save(name,actual,expected){for(const[tag,m]of [['actual',actual],['expected',expected]])fs.writeFileSync(path.join(out,`${name}_${tag}.svg`),`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="200" viewBox="-110 -140 220 200">${m}</svg>`)}
for(const look of ['mama','mihalych']){
 let source=fs.readFileSync(path.join(repo,look==='mama'?'video/rigs/mama/1.1.1/art/female_cut.js':'video/rigs/mihalych/1.0.0/art/mihalych_cut.js'),'utf8');
 if(look==='mama')source=source.replaceAll(' filter="url(#s2)"','').replace('C.CHM=CHM;','C.CHM=CHM;window.qa={PF,fstate,CHM};');
 else source=source.replace('var SHD=\'filter="url(#ds)"\';',"var SHD='';").replace('R.draw=function(st)', 'window.qa={P,mkS,headFront,headSide};R.draw=function(st)');
 const window={};vm.runInNewContext(source,{window});const Q=window.qa;
 for(const pose of ['stand_3q','stand_side','back_view'])for(const expr of (look==='mama'?['neutral','worried_mom','soft_smile']:['tired_neutral','panic','soft_smile']))for(const mouth of [0,.8]){
  if(look==='mama'&&pose==='stand_side')continue;
  const ch={look},p=H.PROTO.resolvePose(ch,pose,{head:{tilt:3,dx:2,dy:1}}),G=H.PROTO.geometry(ch,p);G.pose=p;G.uid='view';
  const ex=H.LOOKS[look].expr[expr];if(!ex)throw Error(expr);const actual=H.LOOKS[look].parts.head(G,ch,{ex,mouth,uid:'view'}),hd=p.head;let m,expected;
  if(look==='mama'){
   const S=Q.fstate({uid:'old',pose:p,expr:ex,mouth},Q.CHM);
   m=p.back?Q.PF.head_back(S):p.view==='side'?Q.PF.head_profile(S):Q.PF.skull(S)+Q.PF.ear(S)+Q.PF.hair_front(S);
   expected=`<g transform="translate(${f(hd.dx)},${f(-25*64/104+hd.dy)}) rotate(${hd.tilt} 0 17) scale(${f(1.18*64/104)})">${m}</g>`;
  }else{
   const S=Q.mkS({uid:'old',pose:p,expr:ex,mouth});m=p.back?Q.P.head_back(S):p.view==='side'?Q.headSide(S):Q.headFront(S,Math.abs(hd.yaw)*30);
   expected=`<g transform="translate(${f(hd.dx)},${f(hd.dy)}) rotate(${hd.tilt} 0 -8)"><g transform="translate(0,-37) scale(${f(64/124)})">${m}</g></g>`;
  }
  save(`${look}_${pose}_${expr}_${mouth}`,actual,expected);
 }
}

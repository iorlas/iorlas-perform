// View-specific face fidelity; only Kristina’s intentionally revised mouth is excluded.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import { fileURLToPath } from 'node:url';
import {loadProto} from './load.mjs';import {withoutMouth,sourceWithoutKristinaMouth} from './mouth_region.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.resolve(root,'../../../..'),out=process.argv[2];
if(!out)throw new Error('usage: node view_qa.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});
const H=loadProto(root),window={};vm.runInNewContext(sourceWithoutKristinaMouth(fs.readFileSync(path.join(repo,'video/rigs/kristina/1.0.2/art/female_cut.js'),'utf8')),{window});
const K=64/(95*1.109),C=window.CAST;
for(const name of ['kristina','friend'])for(const pose of ['stand_3q','stand_side','back_view'])for(const expr of ['neutral','smile','panic'])for(const mouth of [0,.8]){
 const ch={look:name,body:'adult_f'},p=H.PROTO.resolvePose(ch,pose),G=H.PROTO.geometry(ch,p);G.pose=p;G.uid=name;
 const CH=C[name==='kristina'?'CHW':'CHF'],st={uid:name,pose:p,expr:CH.expr[expr],mouth},S=C.fstate(st,CH),hd=p.head;
 const actual=withoutMouth(H.LOOKS[name].parts.head(G,ch,{ex:CH.expr[expr],mouth}));
 const rnd=x=>Math.round(x*10)/10,x=G.A.neck[0]+hd.dx+(pose==='stand_side'?4*K:0),y=G.A.neck[1]+CH.dim.neckY*K+hd.dy;
 let m=pose==='stand_side'?C.PF.head_profile(S):pose==='back_view'?C.PF.head_back(S):C.PF.skull(S)+C.PF.ear(S)+C.PF.hair_front(S);
 const expected=C.F22defs(S.uid)+`<g transform="translate(${rnd(x)},${rnd(y)}) rotate(${hd.tilt}) scale(${1.109*K})">${m}</g>`;
 for(const [tag,svg]of [['actual',actual],['expected',expected]])fs.writeFileSync(path.join(out,`${name}_${pose}_${expr}_${mouth}_${tag}.svg`),`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="-90 -110 180 180">${svg}</svg>`);
}

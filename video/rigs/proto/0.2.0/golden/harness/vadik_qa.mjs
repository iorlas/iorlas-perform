// Exact frozen Vadik head comparison after uniform head-unit normalization; no source-rig runtime dependency.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';import {loadProto} from './load.mjs';
const rig=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.resolve(rig,'../../../..'),out=process.argv[2];
if(!out)throw Error('usage: vadik_qa.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});
let src=fs.readFileSync(path.join(repo,'video/rigs/vadik/1.3.0/art/vadik_cut.js'),'utf8');
src=src.replace(/function sh\(S,m,soft\)\{[^\n]+\}/,'function sh(S,m,soft){return m}')
 .replace('  /* head */','  var headStart=o.length;\n  /* head */')
 .replace('  /* held receiver + cord (drawn above head), then hands */','  window.headOnly=o.slice(headStart);\n  /* held receiver + cord (drawn above head), then hands */');
const window={};vm.runInNewContext(src,{window});const H=loadProto(rig),K=64/130;
for(const back of [0,1])for(const yaw of [0,.4,-.4])for(const expr of ['neutral_anxious','panic','blank'])for(const mouth of [0,.6])for(const t of [0,1.3]){
 const ch={look:'vadik'},pose=H.PROTO.resolvePose(ch,'stand',{back,head:{yaw,tilt:3,dx:2,dy:1}}),G=H.PROTO.geometry(ch,pose);G.pose=pose;G.uid='new';
 const actual=H.LOOKS.vadik.parts.head(G,ch,{ex:H.LOOKS.vadik.expr[expr],mouth,t,uid:'new'});
 const old=structuredClone(pose);old.head.dx/=K;old.head.dy/=K;
 window.HF.RIGS.vadik({uid:'old',pose:old,expr:window.HF.EXPR[expr],mouth,t,stand:false});
 const expected=`<g transform="scale(${K})">${window.headOnly}</g>`,name=`${back}_${yaw}_${expr}_${mouth}_${t}`;
 for(const [tag,m]of [['actual',actual],['expected',expected]])fs.writeFileSync(path.join(out,`${name}_${tag}.svg`),`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="160" viewBox="-110 -130 220 160">${m}</svg>`);
}

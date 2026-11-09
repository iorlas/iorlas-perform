// node video/engine/demo/build_remaining_views.mjs OUT_DIR
import fs from 'node:fs';import path from 'node:path';import{fileURLToPath}from 'node:url';import{verifyRigs,enrichActors}from '../src/stage.mjs';import{measureActor}from '../src/measure.mjs';import{loadProto}from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
const out=process.argv[2];if(!out)throw Error('usage: build_remaining_views.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});const names=['vadik','mama','mihalych'],poses=['stand','stand_3q','stand_side','back_view'],titles=['Front · approved reference','Three-quarter','Profile','Rear'],labels={vadik:'Vadik',mama:'Mama',mihalych:'Mihalych'};
const actors=names.map((look,i)=>({id:look,rig:'proto@0.1.0',char:{look},pose:'stand',expr:'neutral',scale:1.6,offset:[245+i*475,0]}));
const shots={schema:'shots/2',scene:'remaining_native_views',duration:8,fps:24,size:[1440,1000],actors,tracks:names.map(look=>({actor:look,channel:'pose',blend:0,keys:poses.map((pose,i)=>({t:i*2,value:pose}))})),camera:{viewBox:[0,0,1440,1000]},sets:{},shots:[]};enrichActors(shots,verifyRigs(['proto@0.1.0']));
for(const actor of actors)actor.offset[1]=900-measureActor(actor).dim.floor*actor.scale;
for(let i=0;i<4;i++){const id='view'+i;shots.sets[id]={svg:`<rect width="1440" height="1000" fill="#eee9df"/><path d="M0,900 H1440" stroke="#b8b6aa"/><text x="720" y="50" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#344452">${titles[i]}</text>${names.map((name,j)=>`<text x="${245+j*475}" y="965" text-anchor="middle" font-family="sans-serif" font-size="25" fill="#344452">${labels[name]}</text>`).join('')}`,props:[]};shots.shots.push({t0:i*2,set:id,cast:names,camera:{viewBox:[0,0,1440,1000]}})}
fs.writeFileSync(path.join(out,'shots.json'),JSON.stringify(shots,null,2));
const H=loadProto(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../rigs/proto/0.1.0'));let sheet='<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1650"><rect width="1400" height="1650" fill="#eee9df"/>';
for(const[i,look]of names.entries())for(const[j,pose]of poses.entries()){
 const x=175+j*350,y=i*550+520;sheet+=`<text x="${20+j*350}" y="${35+i*550}" font-family="sans-serif" font-size="21" fill="#344452">${labels[look]} · ${['Front','Three-quarter','Profile','Rear'][j]}</text>`;
 const ch={look},floor=H.PROTO.measure(ch,pose).dim.floor;sheet+=`<g transform="translate(${x},${y-floor})">${H.RIGS.proto({pose,expr:'neutral',uid:look+j},ch)}</g>`;
}fs.writeFileSync(path.join(out,'sheet.svg'),sheet+'</svg>');console.log(JSON.stringify({out,duration:8}));

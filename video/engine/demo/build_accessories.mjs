// node video/engine/demo/build_accessories.mjs OUT_DIR
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
import {verifyRigs,enrichActors,RIGS_ROOT} from '../src/stage.mjs';import {measureActor} from '../src/measure.mjs';
const out=process.argv[2];if(!out)throw Error('usage: build_accessories.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});
const actors=[
 {id:'ponytail',rig:'proto@0.1.0',pose:'stand',expr:'neutral',scale:1.4,char:{look:'paper',body:'adult_f',hairStyle:'ponytail',hat:{kind:'beanie',color:'#bd7153'},skin:'#d9b49a',top:'#567586',hands:'fingers'}},
 {id:'scarf',rig:'proto@0.1.0',pose:'stand',expr:'neutral',scale:1.4,char:{look:'paper',body:'adult_f',hairStyle:'scarf',hair:'#785964',hat:{kind:'brim',color:'#405864'},skin:'#c99476',top:'#c19b55',hands:'fingers'}},
 {id:'kristina',rig:'proto@0.1.0',pose:'stand',expr:'neutral',scale:1,char:{look:'kristina',body:'adult_f',hat:'hardhat'}},
 {id:'monster',rig:'proto@0.1.0',pose:'stand',expr:'neutral',scale:1.35,char:{look:'monster',skin:'#70917e',hairStyle:'bald',top:'#4d6572',pants:'#384958',mon:{horns:.6,fangs:true,tail:{length:1.3,curl:.6},wings:{span:1.25,fold:.25}}}}
];
const shots={schema:'shots/2',scene:'accessories',duration:6,fps:24,size:[1280,720],world:{world_id:'accessory_review',worlds:{accessory_review:{default_style:'stylized'}}},actors,tracks:[],camera:{viewBox:[0,0,1280,720]},sets:{},shots:[]};
enrichActors(shots,verifyRigs(actors.map(a=>a.rig)));
for(let i=0;i<actors.length;i++){const a=actors[i],m=measureActor(a).dim;a.offset=[[160,480,800,1100][i],Math.round(630-m.floor*a.scale)]}
const titles=['Original hand colours','Cool hand tint','Warm hand tint'],tints=[null,{color:'#7d9eb9',mix:.7},{color:'#d79a79',mix:.6}];
for(let i=0;i<3;i++){
 const set='stage'+i;shots.sets[set]={svg:`<rect width="1280" height="720" fill="#e8e2d8"/><path d="M0,630 H1280 V720 H0Z" fill="#c7c5b7"/><path d="M0,630 H1280" stroke="#8e9286" stroke-width="2"/><text x="640" y="55" text-anchor="middle" font-family="sans-serif" font-size="24" fill="#40505b">${titles[i]}</text>`,props:[]};
 shots.shots.push({t0:i*2,set,camera:{viewBox:[0,0,1280,720]},cast:actors.map(a=>({id:a.id,hand_tint:tints[i]}))});
}
fs.writeFileSync(path.join(out,'shots.json'),JSON.stringify(shots,null,2));
// The same head unit across all four tiers makes proportion changes directly comparable.
const context=vm.createContext({window:{}}),man=verifyRigs(['proto@0.1.0'])[0].manifest;
for(const f of [man.module.file,...man.module.also])vm.runInContext(fs.readFileSync(path.join(RIGS_ROOT,'proto/0.1.0',f),'utf8'),context);
const H=context.window.HF;let sheet='';
for(const[i,style]of ['real','serious','stylized','cute'].entries()){
 const ch={look:'paper',body:'adult_f',style,hairStyle:'ponytail',skin:'#d9b49a',top:'#567586',hands:'fingers'},m=H.PROTO.measure(ch,'stand'),svg=H.RIGS.proto({uid:style,pose:'stand',expr:'neutral'},ch);
 sheet+=`<text x="${i*320+160}" y="32" text-anchor="middle" font-family="sans-serif" font-size="20">${style}</text><g transform="translate(${i*320+160},${660-m.dim.floor*1.35}) scale(1.35)">${svg}</g>`;
}
fs.writeFileSync(path.join(out,'styles.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect width="100%" height="100%" fill="#e8e2d8"/><path d="M0,660 H1280" stroke="#9b9e91"/>${sheet}</svg>`);
console.log(JSON.stringify({out,frames:144,default_style:shots.world.default_style}));

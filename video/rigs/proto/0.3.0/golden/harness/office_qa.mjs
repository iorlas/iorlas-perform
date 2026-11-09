// Compare new human heads and engine object frames to frozen source artwork.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
import {loadProto} from './load.mjs';
const rig=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.resolve(rig,'../../../..'),out=process.argv[2];
if(!out)throw Error('usage: office_qa.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});
const H=loadProto(rig),core=fs.readFileSync(path.join(repo,'video/engine/src/core.js'),'utf8');
function save(name,actual,expected,box){for(const[tag,m]of [['actual',actual],['expected',expected]])fs.writeFileSync(path.join(out,name+'_'+tag+'.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="${box[2]}" height="${box[3]}" viewBox="${box.join(' ')}">${m}</svg>`)}
for(const look of ['palych','stas']){
 let src=fs.readFileSync(path.join(repo,`video/rigs/${look}/1.0.2/art/${look}_cut.js`),'utf8');
 src=src.replace('  /* head */','  var headStart=o.length;\n  /* head */').replace('  /* held receiver','  window.headOnly=o.slice(headStart);\n  /* held receiver');
 const window={};vm.runInNewContext(src,{window});const R=window.HF.RIG[look],K=64/(look==='palych'?136:130),ch={look};
 for(const pose of ['stand','stand_3q','back_view'])for(const expr of ['neutral_anxious','panic','pretend'])for(const mouth of [0,.6,1])for(const t of [0,1.3]){
   const p=H.PROTO.resolvePose(ch,pose),G=H.PROTO.geometry(ch,p);G.pose=p;G.uid=look;
   const actual=H.LOOKS[look].parts.head(G,ch,{ex:R.expr[expr],mouth,t});
   const old=structuredClone(p);old.head.dx/=K;old.head.dy/=K;old.sh=-old.sh/K;
   const whole=window.HF.RIGS[look]({uid:'old',pose:old,expr:R.expr[expr],mouth,t,stand:false});
   const defs=whole.match(/^<defs>[\s\S]*?<\/defs>/)[0],expected=defs+`<g transform="scale(${K})">${window.headOnly}</g>`;
   save(`${look}_${pose}_${expr}_${mouth}_${t}`,actual,expected,[-100,-130,200,160]);
 }
}
const window={};vm.runInNewContext(fs.readFileSync(path.join(repo,'video/rigs/zinaida/1.0.0/art/zinaida_cut.js'),'utf8'),{window});
const Z=window.HF.RIG.zinaida;
for(const state of Object.keys(Z.expr))for(const pose of ['front','q','side'])for(const t of [0,1.7]){
 const actor={id:'zinaida',kind:'object',rig:'zinaida@1.0.0',pose,state,screen_text:'ПРОВЕРКА',led:'pink',shake:.3,cable:.8};
 const shots={actors:[actor],tracks:[],duration:2,camera:{viewBox:[-250,0,850,550]},set:'desk',sets:{desk:{svg:'<g/>',props:[]}},shots:[{t0:0,set:'desk',cast:['zinaida'],camera:{viewBox:[-250,0,850,550]}}]};
 const context=vm.createContext({window:{HF:window.HF,__SHOTS:shots,__MOUTH:{}}});vm.runInContext(core,context);
 const actual=context.window.SpikeCore.frame(t),expected=Z.draw({uid:'o_zinaida',pose,state,t,screen_text:actor.screen_text,led:actor.led,shake:actor.shake,expr:{...Z.expr[state],cable:.8}});
 save(`zinaida_${state}_${pose}_${t}`,actual,expected,[-250,0,850,550]);
}

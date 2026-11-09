// Native engine contract for a repeatable generic-turn / speech / gaze review.
import fs from 'node:fs';import path from 'node:path';import {loadProto} from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
const out=process.argv[2];if(!out)throw Error('usage: build_generic_motion.mjs SCENE_DIR');fs.mkdirSync(out,{recursive:true});
const H=loadProto('./video/rigs/proto/0.1.0'),fps=24,duration=12,looks=[
 {look:'paper',glasses:'round'}, {look:'hooded',top:'#30383c',hoodC:'#202730',skin:'#b8b2a1',eyes:'pits'},
 {look:'monster',skin:'#71815b',hairStyle:'bald',mon:{horns:.6,eyes:2,fangs:true,spots:'#455437',claws:true}}];
H.PROTO.configureWorld({default_style:'stylized'});
const actors=looks.map((char,i)=>{const d=H.PROTO.measure(char,'stand');return {id:char.look,rig:'proto@0.1.0',char,pose:'stand',offset:[260+i*380,620-d.dim.floor],mouth:'mouth_'+char.look+'.json'}});
const views=['stand','stand_3q','stand_side','stand_side','stand','arm_raised'],shots=views.map((pose,i)=>({id:'generic.'+i,t0:i*2,frame:'wide',camera:{viewBox:[0,0,1280,720]},cast:actors.map(a=>({id:a.id,pose,pose_override:i===3?{face:-1}:{}}))}));
const tracks=actors.map(a=>({actor:a.id,channel:'gaze',blend:.3,keys:[{t:0,value:{x:0}},{t:1,value:{x:.8}},{t:3,value:{x:-.6,y:.2}},{t:5,value:{x:.5}},{t:8,value:{cam:1}}]}));
const scene={schema:'shots/2',scene:'generic',title:'Generic turns',world:{default_style:'stylized'},fps,size:[1280,720],duration,background:'#e8e2d8',actors,tracks,shots};
fs.writeFileSync(path.join(out,'shots.json'),JSON.stringify(scene,null,1));
for(const a of actors)fs.writeFileSync(path.join(out,a.mouth),JSON.stringify({fps,samples:Array.from({length:fps*duration},(_,i)=>.7*Math.max(0,Math.sin(i/fps*13)))}));
console.log(out);

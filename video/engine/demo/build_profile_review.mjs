// node video/engine/demo/build_profile_review.mjs OUT_DIR
// Silent speech/gaze test of the refined profiles, followed by a mirrored view.
import fs from 'node:fs';import path from 'node:path';import{verifyRigs,enrichActors}from '../src/stage.mjs';
const out=process.argv[2];if(!out)throw Error('usage: build_profile_review.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});const duration=8,fps=24,names=['vadik','mama'];
const actors=names.map((look,i)=>({id:look,rig:'proto@0.1.0',pose:'stand_side',expr:'neutral',char:{look},scale:3.2,offset:[300+i*640,440],mouth:look+'_mouth.json'}));
const shots={schema:'shots/2',scene:'profile_review',duration,fps,size:[1280,600],actors,tracks:[],camera:{viewBox:[0,0,1280,600]},sets:{},shots:[]};
for(const a of actors){
 shots.tracks.push({actor:a.id,channel:'pose',blend:0,keys:[{t:0,value:'stand_side'},{t:4,value:'stand_side',override:{face:-1}}]});
 shots.tracks.push({actor:a.id,channel:'gaze',blend:.2,keys:[{t:0,value:{x:0,y:0}},{t:1,value:{x:.8,y:0}},{t:2.5,value:{x:-.8,y:.3}},{t:4,value:{x:0,y:0}},{t:5,value:{x:.8,y:0}},{t:6.5,value:{x:-.8,y:.3}}]});
 const samples=Array.from({length:duration*fps},(_,i)=>{const t=i/fps,u=t%4;return u>.6&&u<3.5?Math.max(0,Math.sin((u-.6)*Math.PI*4.3))*.92:0});
 fs.writeFileSync(path.join(out,a.mouth),JSON.stringify({kind:'mouth_open',fps,samples}));
}
for(const[i,title]of ['Profiles · speech and gaze','Mirrored profiles · speech and gaze'].entries()){const id='view'+i;shots.sets[id]={svg:`<rect width="1280" height="600" fill="#eee9df"/><text x="640" y="37" text-anchor="middle" font-family="sans-serif" font-size="25" fill="#344452">${title}</text><text x="640" y="65" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#63716f">Silent test · synthetic mouth envelope</text><text x="300" y="105" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#344452">Vadik</text><text x="940" y="105" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#344452">Mama</text>`,props:[]};shots.shots.push({t0:i*4,set:id,cast:names,camera:{viewBox:[0,0,1280,600]}})}
enrichActors(shots,verifyRigs(['proto@0.1.0']));fs.writeFileSync(path.join(out,'shots.json'),JSON.stringify(shots,null,2));console.log(JSON.stringify({out,duration}));

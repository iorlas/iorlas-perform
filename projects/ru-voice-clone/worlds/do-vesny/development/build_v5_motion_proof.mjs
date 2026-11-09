// Short production-engine experiment, not a replacement full film.
import fs from 'node:fs';import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {object,place,room} from '../video/v4/object-kit.mjs';
const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const plugin=process.env.PERFORM_CHECKOUT||'/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale';
const {loadProto}=await import(path.join(plugin,'video/rigs/proto/0.4.0/golden/harness/load.mjs'));
const H=loadProto(path.join(plugin,'video/rigs/proto/0.4.0'));
const cast=JSON.parse(fs.readFileSync(path.join(base,'video/v2/cast.json')));
cast.anton.appearance.expressive=true;
const out=path.join(base,'renders/v5-motion-proof/scene');fs.mkdirSync(out,{recursive:true});
const fps=30,duration=16,k=1.08,floor=820,root=floor-H.PROTO.measure(cast.anton,'stand_side').dim.floor*k;
const actor={id:'anton',kind:'character',rig:'proto@0.4.0',char:cast.anton,pose:'stand_side',expr:'worried',mouth:'mouth_anton.json',scale:k,offset:[60,root]};
const clamp=x=>Math.min(1,Math.max(0,x));const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const poseKeys=[];const contact=[];
for(let f=0;f<=duration*fps;f++) {
  const t=f/fps,u=smooth((t-1.5)/1.25),distance=265*u,stride=265/(2*64*k),phase=.25+distance/(2*stride*64*k);
  const foot=p=>{p=((p%1)+1)%1;return p<.5?[stride*(.5-2*p),0]:[stride*(-.5+2*(p-.5)),-.11*Math.sin((p-.5)*Math.PI*2)]};
  const near=foot(phase),far=foot(phase+.5),env=smooth((t-1.5)/.12)*smooth((2.93-t)/.18);
  let override={occlude_far_arm:true,gait:{nx:near[0]*env,ny:near[1]*env,fx:far[0]*env,fy:far[1]*env,hipdy:(.015+Math.max(...[near,far].filter(v=>v[1]===0).map(v=>2.73-Math.sqrt(2.73**2-v[0]**2))))*env},head:{tilt:0},R:{h:[-Math.cos(phase*Math.PI*2)*.34*env,1.98],relaxed:false},L:{h:[Math.cos(phase*Math.PI*2)*.34*env,1.98],relaxed:false}};
  if(t>=5.4&&t<10) {
    const reach=smooth((t-5.4)/.7)*(1-smooth((t-8.6)/.55));
    const open=.13*smooth((t-6.5)/1.5);
    const prop=object('cupboard',{open});const target=prop.anchors_m.handle.map((v,i)=>[350,340][i]+v*240);
    // Match the semantic hand contact, not the wrist centre, to the actual moving handle.
    const hand={h:[(target[0]-325)/(k*64),(target[1]-root)/(k*64)-.15],hand:'open',abs:0,relaxed:false,reach:.999};
    override.R={...hand,h:hand.h.map((v,i)=>[0,1.98][i]+(v-[0,1.98][i])*reach)};
    if(t>=6.2&&t<=8.5){const p=H.PROTO.resolvePose(cast.anton,'stand_side',override);const c=H.PROTO.measure(cast.anton,p).hand_contacts.R.point;contact.push({t,error_px:Math.hypot(c[0]*k+325-target[0],c[1]*k+root-target[1])});}
  }
  poseKeys.push({t,value:t<10?'stand_side':'stand',override:t<10?override:{head:{tilt:t<12?-4:0},R:{h:[.92,2.3]}}});
}
const sets={},shots=[];
for(let i=0;i<65;i++){
  const t=i*.25,open=.13*smooth((t-6.5)/1.5),id='room_'+i;
  sets[id]={svg:room({open,texture:true}).replace("translate(18 642.4)","translate(18 625.4)"),props:[]};
  shots.push({id:'continuous_'+i,t0:t,set:id,frame:'wide',camera:{viewBox:t>=10&&t<13?[245,340,180,320]:[0,0,540,960]},cast:[{id:'anton',motion:{t0:1.5,t1:2.75,easing:'smooth',from:[60,root],to:[325,root]}}]});
}
// No cuts during travel/contact: ownership and floor contact can be judged continuously.
const scene={schema:'shots/2',scene:'v5-motion-proof',title:'Cupboard — design and movement test',world:{world_id:'do-vesny',default_style:'serious'},fps,size:[1080,1920],duration,background:'#a7b5b4',camera:{viewBox:[0,0,540,960]},actors:[actor],tracks:[{actor:'anton',channel:'pose',blend:0,keys:poseKeys},{actor:'anton',channel:'expr',blend:.3,keys:[{t:0,value:'worried'},{t:6.2,value:'surprised'},{t:8.6,value:'afraid'},{t:11.8,value:'glad'},{t:14,value:'worried'}]}],shots:shots.filter(s=>s.t0<duration),sets,caption_style:{theme:'paper',x:.5,y:.685,max_width:.64},captions:[{t0:6.9,t1:9.4,words:[{w:'Лена. Здесь тепло.',t0:6.9,t1:9.4}]}]};
fs.writeFileSync(path.join(out,'shots.json'),JSON.stringify(scene));
const objects=[];
for(const variant of ['cold','warm'])for(const type of ['cupboard','table','chair','window','radiator'])objects.push(object(type,{palette:variant,wear:true}));
fs.writeFileSync(path.join(out,'object-anchors.json'),JSON.stringify(objects.map(({svg,...o})=>o),null,2));
fs.writeFileSync(path.join(out,'contact-check.json'),JSON.stringify({max_error_px:Math.max(...contact.map(c=>c.error_px)),samples:contact},null,2));
const gallery=objects.map((o,i)=>`<g transform="translate(${20+(i%5)*205} ${55+Math.floor(i/5)*350})">${place(o,0,0,135)}<text y="290" fill="#33494e" font-size="14" font-family="Arial">${o.type} · ${i<5?'cold':'variant'}</text></g>`).join('');
fs.writeFileSync(path.join(out,'object-kit.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="780" viewBox="0 0 1080 780"><rect width="1080" height="780" fill="#e7e1d5"/>${gallery}</svg>`);
for(const texture of [false,true])fs.writeFileSync(path.join(out,texture?'room-paper.svg':'room-clean.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 540 960">${room({texture})}</svg>`);
console.log(JSON.stringify({out,root,max_contact_error_px:Math.max(...contact.map(c=>c.error_px))}));

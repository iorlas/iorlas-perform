import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {adaptProfileArt} from './profile_art_adapter.mjs';
const base=path.dirname(fileURLToPath(import.meta.url));
const perform=process.env.PERFORM_CHECKOUT||path.resolve(base,'../../../../..');
const rig=path.join(perform,'video/rigs/proto/0.4.0');
const {loadProto}=await import(pathToFileURL(path.join(rig,'golden/harness/load.mjs')));
const H=loadProto(rig);
adaptProfileArt(H);
const ch=JSON.parse(fs.readFileSync(path.join(base,'../video/v2/cast.json'))).anton;
ch.appearance.expressive=true;
const plan=JSON.parse(fs.readFileSync(path.join(base,'performance.json')));
const actor=plan.actor, gait=actor.gait, pathPlan=actor.path, reachPlan=actor.reach;
const floor=H.PROTO.measure(ch,'stand_side').dim.floor, px=actor.source_pixel_m;
const items=JSON.parse(fs.readFileSync(path.join(base,'objects.resolved.json'))).objects;
const doorway=items.find(o=>o.id===reachPlan.object);
const handle=doorway.anchors[reachPlan.anchor].map((v,i)=>v+doorway.world_position_m[i]);
const clamp=v=>Math.max(0,Math.min(1,v));const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const contacts=[], armChecks=[];
for(let f=0;f<plan.frames;f++){
 const t=f/plan.fps,walk=clamp((f-pathPlan.f0)/(pathPlan.f1-pathPlan.f0)),distance=(pathPlan.to[0]-pathPlan.from[0])*walk;
 const env=ease((f-pathPlan.f0)/gait.blend_frames)*ease((pathPlan.f1-f)/gait.blend_frames),phase=gait.phase+distance/gait.cycle_distance_m;
 const foot=p=>{p=((p%1)+1)%1;return p<.5?[.91*(.5-2*p),0]:[.91*(-.5+2*(p-.5)),-.14*Math.sin((p-.5)*2*Math.PI)]};
 const n=foot(phase),fa=foot(phase+.5);
 const reach=ease((f-reachPlan.f0)/(reachPlan.contact_f0-reachPlan.f0))*(1-ease((f-reachPlan.contact_f1)/(reachPlan.f1-reachPlan.contact_f1)));
 const angle=reachPlan.hand_angle_deg*reach, radians=angle*Math.PI/180;
 const target=[(handle[0]-pathPlan.to[0])/(64*px)+.15*Math.sin(radians),(floor*px-handle[1])/(64*px)-.15*Math.cos(radians)];
 const override={occlude_far_arm:true,gait:{nx:n[0]*env,ny:n[1]*env,fx:fa[0]*env,fy:fa[1]*env,hipdy:.035*env},R:{h:[target[0]*reach-Math.cos(phase*2*Math.PI)*.28*env,1.98+(target[1]-1.98)*reach],hand:reach>.8?'open':'relaxed',relaxed:false,abs:angle,reach:.999,bend:1},L:{h:[Math.cos(phase*2*Math.PI)*.28*env,1.98],relaxed:false,bend:1}};
 const pose=H.PROTO.resolvePose(ch,'stand_side',override);
 const measured=H.PROTO.measure(ch,pose);
 if(f>=reachPlan.contact_f0&&f<=reachPlan.contact_f1){armChecks.push({t,shoulder:measured.anchors.sh_R,elbow:measured.anchors.el_R,wrist:measured.anchors.wr_R,rotation:measured.hand_contacts.R.rotation});}
 // The 2D rig includes an offset duplicate silhouette as a graphic shadow.
 // In Godot that becomes a second physical-looking body/foot. Use real 3D shadows.
 const expr=actor.expressions.filter(cue=>f>=cue.frame).at(-1).name;
 const art=H.RIGS.proto({uid:`anton_${f}`,pose,expr,mouth:0,t},ch).replace(/<use\b[^>]*filter="url\(#[^"]+\)"[^>]*\/>/g,'');
 if(/NaN|undefined/.test(art))throw Error('invalid SVG '+f);
 fs.writeFileSync(path.join(base,`${actor.texture_directory}/${String(f).padStart(3,'0')}.svg`),`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="920" viewBox="-160 -130 320 460">${art}</svg>`);
 if(f>=reachPlan.contact_f0&&f<=reachPlan.contact_f1){const p=H.PROTO.measure(ch,pose).hand_contacts.R.point;contacts.push({t,error_m:Math.hypot(p[0]*px+pathPlan.to[0]-handle[0],(floor-p[1])*px-handle[1])});}
}
fs.writeFileSync(path.join(base,'assets/door-label.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="256" viewBox="0 0 512 256"><path fill="#ede1bf" d="M18 24L492 14 480 240 25 229Z"/><path fill="none" stroke="#9e8b6d" stroke-width="3" d="M35 38L474 30 464 220 40 213Z"/><text x="256" y="112" text-anchor="middle" font-family="Arial" font-size="44" fill="#4a5149">ДО ВЕСНЫ</text><text x="256" y="174" text-anchor="middle" font-family="Arial" font-size="25" fill="#6f7568">НЕ ОТКРЫВАТЬ</text></svg>`);
fs.writeFileSync(path.join(base,'asset-check.json'),JSON.stringify({rig:'proto@0.4.0',frames:plan.frames,source:'../video/v2/cast.json',svg_scale_m_per_source_px:px,floor,max_hand_contact_error_m:Math.max(...contacts.map(c=>c.error_m)),contacts,armChecks},null,2));
console.log(`Generated ${plan.frames} SVG actor frames and door label.`);

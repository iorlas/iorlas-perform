import fs from 'node:fs';
import {loadProto} from '/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.2.0/golden/harness/load.mjs';
const P='/Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny',H=loadProto('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.2.0'),cast=JSON.parse(fs.readFileSync(P+'/video/v2/cast.json'));
const entries=[
{id:'anton',x_m:5.25,pose:'stand',pose_override:{L:{h:[-.2,1.87],hand:'open',abs:0}}},
{id:'lena',x_m:4.9,pose:'stand',pose_override:{R:{h:[.4,1.67],hand:'open',abs:0}}},
{id:'nika',x_m:5.1,pose:'stand',pose_override:{L:{h:[-.4,.57],hand:'fist',abs:180},R:{h:[.4,.57],hand:'fist',abs:180}}}];
const y={anton:367,lena:377,nika:447},points={};
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="720" height="960" viewBox="940 250 260 390"><rect x="0" y="0" width="2000" height="2000" fill="#b59b75"/>';
for(const e of entries){const ch=cast[e.id],pose=H.PROTO.resolvePose(ch,e.pose,e.pose_override),m=H.PROTO.measure(ch,pose);points[e.id]={};for(const hand of ['L','R'])points[e.id][hand]=m.hand_contacts[hand].point.map((v,i)=>v*.78125+(i?y[e.id]:e.x_m*200));svg+=`<g transform="translate(${e.x_m*200},${y[e.id]}) scale(.78125)">${H.RIGS.proto({uid:e.id,pose,expr:'worried',mouth:0,t:1},ch)}</g>`;}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const errors={mother_child_px:dist(points.lena.R,points.nika.L),father_child_px:dist(points.anton.L,points.nika.R)};
if(Object.values(errors).some(x=>x>3))throw Error(JSON.stringify({errors,points}));
fs.writeFileSync(P+'/video/v2/crossing.json',JSON.stringify(entries,null,2));fs.writeFileSync(P+'/renders/v2/paired-contacts.json',JSON.stringify({errors,points},null,2));fs.writeFileSync(P+'/renders/v2/paired-contacts.svg',svg+'</svg>');
console.log(errors);

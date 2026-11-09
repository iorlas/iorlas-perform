import fs from 'node:fs';
import {loadProto} from '/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.2.0/golden/harness/load.mjs';
const P='/Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny',H=loadProto('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.2.0'),cast=JSON.parse(fs.readFileSync(P+'/video/v2/cast.json'));
const fig=(id,pose='stand',override={})=>H.RIGS.proto({uid:'ref_'+id,pose:H.PROTO.resolvePose(cast[id],pose,override),expr:'worried',mouth:0,t:1},cast[id]);
const out={};
for(const [name,pose,ov] of [['still','stand_side',{}],['turned','stand',{}],['raised','stand',{R:{h:[.9,-.4],hand:'flat'}}],['touch','stand',{L:{h:[-1.4,-.45],hand:'flat'}}]]){
 out['mirror_'+name]='<rect x="758" y="190" width="160" height="400" rx="3" fill="#4d5455"/><rect x="769" y="201" width="138" height="378" fill="#a4b0b0"/><g transform="translate(832,280) scale(-.59,.59)">'+fig('anton',pose,ov)+'</g><path d="M774,205 H901 V575 H774Z" fill="#acc3c8" opacity=".17"/>';
}
// Inserts use the same tested hand construction as the body rig, composed in world space.
function hand(id,kind,x,y,scale=2,rot=0){let ch=H.PROTO.character(cast[id]),G=H.PROTO.geometry(ch,H.PROTO.resolvePose(ch,'stand'));return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${scale})">${H.LOOKS.paper.handKind(G,ch,kind,1)}</g>`}
out.frost_hand='<rect x="540" y="300" width="280" height="230" fill="#c4d7db"/><path d="M555,310 L590,390 L568,465 M805,322 L752,408 L797,502 M653,310 L672,386" fill="none" stroke="#e6eef0" stroke-width="5"/><ellipse cx="680" cy="405" rx="56" ry="85" fill="#8dabb5"/>'+hand('nika','flat',680,344,2.1);
out.warm_hand='<rect x="530" y="260" width="300" height="300" fill="#7b8387"/><path d="M715,265 V550" stroke="#b0a077" stroke-width="5"/>'+hand('anton','flat',660,325,2.3,0);
out.warm_hand_lena='<rect x="530" y="260" width="300" height="300" fill="#7b8387"/><path d="M715,265 V550" stroke="#d6b778" stroke-width="7"/>'+hand('lena','flat',660,325,2.3,0);
out.weak_grip='<rect x="530" y="260" width="300" height="300" fill="#64717b"/>'+hand('lena','point',625,408,2,-90)+hand('nika','open',696,340,1.6,12);
out.strong_grip='<rect x="530" y="260" width="300" height="300" fill="#b59b75"/>'+hand('anton','point',625,408,2,-90)+hand('nika','grip',696,357,1.6,12);
out.connected='<rect x="530" y="260" width="300" height="300" fill="#b59b75"/>'+hand('anton','open',600,330,1.9,-30)+hand('lena','open',760,330,1.9,30)+hand('nika','grip',681,379,1.6,0);
fs.writeFileSync(P+'/video/v2/fragments.json',JSON.stringify(out));

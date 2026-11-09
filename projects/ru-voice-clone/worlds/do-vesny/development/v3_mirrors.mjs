// A wall mirror crops the reflected person's body naturally; no giant floating double.
import fs from 'node:fs';
import {loadProto} from '/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.2.0/golden/harness/load.mjs';
const P='/Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny',H=loadProto('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.2.0'),cast=JSON.parse(fs.readFileSync(P+'/video/v2/cast.json'));
let fragments={};
for(const [name,pose,ov] of [['still','stand_side',{}],['turned','stand',{}],['raised','stand',{R:{h:[.9,-.4],hand:'flat'}}],['touch','stand',{L:{h:[-1.4,-.45],hand:'flat'}}]]){
 const fig=H.RIGS.proto({uid:'mirror_'+name,pose:H.PROTO.resolvePose(cast.anton,pose,ov),expr:'worried',mouth:0,t:1},cast.anton);
 fragments[name]=`<rect x="770" y="240" width="130" height="280" rx="4" fill="#4d5455"/><defs><clipPath id="mirror_${name}"><rect x="780" y="250" width="110" height="260"/></clipPath></defs><rect x="780" y="250" width="110" height="260" fill="#a4b0b0"/><g clip-path="url(#mirror_${name})"><g transform="translate(835,367) scale(-.78125,.78125)">${fig}</g>${name==='touch'?'<path d="M882,333 V450" stroke="#d8bc7c" stroke-width="5"/>':''}</g>`;
}
const silhouette=(ch,uid)=>H.RIGS.proto({uid,pose:H.PROTO.resolvePose(ch,'stand'),expr:'neutral',mouth:0,t:1},ch).replace(/fill="[^"]*"/g,'fill="#555b59"').replace(/stroke="[^"]*"/g,'stroke="#555b59"');
fragments.far_people='<rect x="920" y="240" width="70" height="160" fill="#d4b57e"/><path d="M920,375 H990" stroke="#af956d" stroke-width="4"/><g transform="translate(943,278) scale(.3)">'+silhouette(cast.anton,'other_adult')+'</g><g transform="translate(975,323) scale(.23)">'+silhouette(cast.nika,'other_child')+'</g>';
fs.writeFileSync(P+'/video/v3/mirrors.json',JSON.stringify(fragments));

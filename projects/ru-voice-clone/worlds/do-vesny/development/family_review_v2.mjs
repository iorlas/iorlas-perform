import fs from 'node:fs';
import {loadProto} from '/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.2.0/golden/harness/load.mjs';
const P='/Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny',H=loadProto('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.2.0'),cast=JSON.parse(fs.readFileSync(P+'/video/v2/cast.json'));
let s='<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="960"><rect width="1440" height="960" fill="#e8e3d9"/>';
for(const [col,[id,ch]] of Object.entries(cast).entries()){
 const x=col*480;s+=`<text x="${x+30}" y="38" font-family="Arial" font-size="24" fill="#34434b">${id} · custom design / shared rig</text>`;
 for(const [i,pose] of ['stand','stand_side'].entries()){
  let p=H.PROTO.resolvePose(ch,pose),art=H.RIGS.proto({uid:`head_${col}_${i}`,pose:p,expr:'neutral',mouth:.25,t:1},ch);
  s+=`<svg x="${x+30+i*220}" y="65" width="200" height="210" viewBox="-44 -83 88 91">${art}</svg>`;
 }
 const pose=H.PROTO.resolvePose(ch,'stand'),G=H.PROTO.geometry(ch,pose),art=H.RIGS.proto({uid:`body_${col}`,pose,expr:'neutral',mouth:0,t:1},ch),k=1.1,yy=760-G.A.floor_y*k;
 s+=`<g transform="translate(${x+155},${yy}) scale(${k})">${art}</g>`;
 let sil=art.replace(/fill="[^"]*"/g,'fill="#34434b"').replace(/stroke="[^"]*"/g,'stroke="#34434b"');
 s+=`<g transform="translate(${x+350},${yy}) scale(${k})">${sil}</g>`;
 s+=`<path d="M${x+35},765 H${x+440}" stroke="#a4aba5"/><text x="${x+40}" y="805" font-family="Arial" font-size="18" fill="#48565a">front / profile · neutral speech</text><text x="${x+40}" y="835" font-family="Arial" font-size="18" fill="#48565a">family scale · silhouette</text>`;
}
fs.writeFileSync(P+'/renders/v2/family-design.svg',s+'</svg>');

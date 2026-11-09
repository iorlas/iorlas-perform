import fs from 'node:fs';
import {loadProto} from '/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.2.0/golden/harness/load.mjs';
const P='/Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny',H=loadProto('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.2.0');
const cast=JSON.parse(fs.readFileSync(P+'/video/v2/cast.json'));
let s='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1180"><rect width="1600" height="1180" fill="#e8e3d9"/>';
for(const [row,[id,ch]] of Object.entries(cast).entries()){
 s+=`<text x="30" y="${row*380+32}" font-family="Arial" font-size="23" fill="#34434b">${id} · shared skeleton / custom artwork</text>`;
 for(let col=0;col<4;col++){
  const pose=['stand','stand_3q','stand_side','sit'][col],p=H.PROTO.resolvePose(ch,pose),svg=H.RIGS.proto({uid:`${id}_${col}`,pose:p,expr:col===3?'worried':'neutral',mouth:col===2?.35:0,t:1},ch);
  if(/NaN|undefined/.test(svg))throw Error(id+' invalid art');
  const scale=col===3?.5:.46;
  s+=`<g transform="translate(${col*400+200},${row*380+105}) scale(${scale})">${svg}</g>`;
 }
}
s+='</svg>';fs.writeFileSync(P+'/renders/v2/cast-review.svg',s);

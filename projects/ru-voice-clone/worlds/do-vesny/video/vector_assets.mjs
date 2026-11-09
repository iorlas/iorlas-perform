import fs from 'node:fs';import path from 'node:path';
import {loadProto} from '/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.1.0/golden/harness/load.mjs';
const dir=path.dirname(new URL(import.meta.url).pathname),root='/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/rigs/proto/0.1.0',H=loadProto(root),cast=JSON.parse(fs.readFileSync(path.join(dir,'cast.json'),'utf8'));
H.PROTO.configureWorld({default_style:'serious'});
function person(id,pose='stand',variant={}){return H.PROTO.draw({ch:id,uid:'fx_'+id+'_'+pose,pose:H.PROTO.resolvePose(cast[id],pose,variant),expr:H.EXPR.neutral,mouth:0,key:1,stand:true,gaze:{x:0,y:0},shake:{x:0,y:0,r:0},t:0},cast[id])}
let review='<rect width="1100" height="800" fill="#e4e0d6"/>';
for(const [i,id] of Object.keys(cast).entries()){
 const m=H.PROTO.measure(cast[id],'stand');review+='<g transform="translate('+(220+i*330)+' '+(720-m.dim.floor)+')">'+person(id)+'</g><text x="'+(220+i*330)+'" y="770" font-family="Arial" font-size="26" text-anchor="middle" fill="#292d34">'+id+'</text>';
}
fs.writeFileSync(path.join(dir,'cast-review.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="800">'+review+'</svg>');
// Mirror states are generated from the same verified actor; not a replacement character drawing.
const mirror={};
for(const [name,pose] of [['before','stand'],['after','stand_side']]){
 const ch={...cast.anton,outfit:'coat'},m=H.PROTO.measure(ch,pose),svg=H.PROTO.draw({ch:'anton',uid:'mirror_'+name,pose:H.PROTO.resolvePose(ch,pose,{head:{tilt:0}}),expr:H.EXPR.worried,mouth:0,key:1,stand:true,gaze:{x:0,y:0},shake:{x:0,y:0,r:0},t:0},ch);
 mirror[name]='<defs><clipPath id="mirror_clip_'+name+'"><rect x="6" y="6" width="208" height="360" rx="70"/></clipPath></defs><rect x="0" y="0" width="220" height="380" rx="78" fill="#6e695f"/><rect x="6" y="6" width="208" height="368" rx="72" fill="#82939a"/><g clip-path="url(#mirror_clip_'+name+')"><g transform="translate(110 '+(390-m.dim.floor*.75)+') scale(-.75 .75)">'+svg+'</g><path d="M15,130 L185,30 L205,55 L25,165 Z" fill="#dce7e4" opacity=".2"/></g>';
}
fs.writeFileSync(path.join(dir,'mirror-states.json'),JSON.stringify(mirror));

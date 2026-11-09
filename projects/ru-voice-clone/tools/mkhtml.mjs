import {objs} from './setdef.mjs';import fs from 'fs';
const order=['bg','mid','mid_front','fg'];
const layers={};order.forEach(l=>layers[l]=objs.filter(o=>o.layer===l).map(o=>'<g id="'+o.id+'">'+o.svg+'</g>').join(''));
const head=`<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#fff}</style></head><body><div id="c"></div>
<script src="file:///Users/iorlas/Workspaces/iorlas-perform-video-spike/video/rigs/mama/1.0.0/golden/harness/hf.js"></script><script src="file:///Users/iorlas/Workspaces/iorlas-perform-video-spike/video/rigs/mama/1.0.0/golden/harness/poses.js"></script><script src="file:///Users/iorlas/Workspaces/iorlas-perform-video-spike/video/rigs/mama/1.0.0/golden/harness/puppet.js"></script><script src="file:///Users/iorlas/Workspaces/iorlas-perform-video-spike/video/rigs/vadik/1.2.0/art/vadik_cut.js"></script><script src="file:///Users/iorlas/Workspaces/iorlas-perform-video-spike/video/rigs/mama/1.0.0/art/female_cut.js"></script><script>
var HF=window.HF,LAYERS=${JSON.stringify(layers)},uidn=0;
function J(x){return JSON.parse(JSON.stringify(x))}
function mama(pose,expr,prop,mouth){var st={ch:'mama',uid:'mm'+(++uidn),pose:J(HF.POSES_F[pose]),expr:J(HF.EXPR_F.mama[expr]),mouth:mouth||0,gaze:{x:0,y:0,cam:0},key:1,stand:true,t:0.8,shake:{x:0,y:0,r:0},shoes:'slipper'};if(prop)st.prop=prop;return HF.RIGS.mama(st,HF.CHARS.mama)}
function vad(pose,expr){var st={ch:'vadik_cut',uid:'vv'+(++uidn),pose:J(HF.POSES[pose]),expr:J(HF.EXPR[expr]),mouth:0,gaze:{x:0,y:0,cam:0},key:1,stand:true,t:0.8,shake:{x:0,y:0,r:0}};return HF.drawActor(st)}
// set composite: bg, mid, cast, mid_front, fg ; cast = {mama:{pose,expr,prop}, vadik:{pose,expr}}
function kitchen(cast,id){cast=cast||{};var s='<g>'+LAYERS.bg+LAYERS.mid;
 if(cast.mama)s+='<g id="setA_slot_mama" transform="translate(403,285) scale(.62)">'+mama(cast.mama.pose,cast.mama.expr,cast.mama.prop)+'</g>';
 if(cast.vadik)s+='<clipPath id="vclip'+id+'"><rect x="0" y="0" width="1280" height="640"/></clipPath><g clip-path="url(#vclip'+id+')"><g id="setA_slot_vadik" transform="translate(975,352) scale(.62)">'+vad(cast.vadik.pose,cast.vadik.expr)+'</g></g>';
 return s+LAYERS.mid_front+LAYERS.fg+'</g>'}
`;
fs.writeFileSync('head.js',head);

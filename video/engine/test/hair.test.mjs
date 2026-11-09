import test from 'node:test';import assert from 'node:assert/strict';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {loadProto} from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../rigs/proto/0.1.0');
const I=[1,0,0,1,0,0];
function mul(a,b){return [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]}
function matrix(s){let m=I;for(const[,kind,args]of s.matchAll(/(translate|rotate|scale)\(([^)]+)\)/g)){
 const a=args.trim().split(/[ ,]+/).map(Number);let n;
 if(kind==='translate')n=[1,0,0,1,a[0],a[1]||0];
 if(kind==='scale')n=[a[0],0,0,a[1]??a[0],0,0];
 if(kind==='rotate'){const r=a[0]*Math.PI/180,c=Math.cos(r),v=Math.sin(r);n=[c,v,-v,c,0,0];if(a.length>1)n=mul(mul([1,0,0,1,a[1],a[2]],n),[1,0,0,1,-a[1],-a[2]])}
 m=mul(m,n);
 }return m}
function probes(svg){let stack=[I],out=[];for(const m of svg.matchAll(/<(\/?)([\w:-]+)\b([^>]*?)(\/?)>/g)){
 if(m[1]){stack.pop();continue}
 const attrs=m[3],tf=attrs.match(/\btransform="([^"]*)"/),M=mul(stack.at(-1),matrix(tf?.[1]||'')),name=attrs.match(/data-(?:probe|slot)="([^"]*)"/);
 if(name){const x=Number(attrs.match(/\bcx="([^"]*)"/)?.[1]||0),y=Number(attrs.match(/\bcy="([^"]*)"/)?.[1]||0);out.push({name:name[1],M,x:M[0]*x+M[2]*y+M[4],y:M[1]*x+M[3]*y+M[5]})}
 if(!m[4])stack.push(M);
 }return out}

test('rear hair and head share torso lean across front-facing looks',()=>{
 for(const look of ['paper','kristina','friend','mama','hooded','monster','vadik','mihalych','palych','stas'])for(const lean of [-13,17]){
  const H=loadProto(root),L=H.LOOKS[look],ch={look,body:'adult_f'},p=H.PROTO.resolvePose(ch,'slump_sit',{lean}),G=H.PROTO.geometry(ch,p);
  for(const part of ['torso','neck','legs','arms'])L.parts[part]=()=>'';
  L.parts.hair_back=()=>'<circle data-probe="hair" cx="0" cy="-40" r="2"/>';
  L.parts.head=()=>'<circle data-probe="head" cx="0" cy="-40" r="2"/>';
  const points=probes(H.RIGS.proto({uid:'test',pose:p,expr:'neutral'},ch)),hair=points.find(p=>p.name==='hair'),head=points.find(p=>p.name==='head');
  assert.ok(Math.abs(hair.x-head.x)<.001&&Math.abs(hair.y-head.y)<.001,`${look}: rear hair detached from head at lean ${lean}`);
  const pivot=Math.round(G.A.pelvis[1]*10)/10,r=G.lean*Math.PI/180;
  assert.ok(Math.abs(head.x-Math.sin(r)*(pivot+40))<.01,`${look}: head lean not applied`);
 }
});

test('paper rear hair follows the same local head translation and tilt as its face',()=>{
 const H=loadProto(root),ch=H.PROTO.character({look:'paper',hairStyle:'long'}),p=H.PROTO.resolvePose(ch,'stand',{head:{dx:7,dy:3,tilt:11}}),G=H.PROTO.geometry(ch,p);G.pose=p;
 const L=H.LOOKS.paper.parts,back=L.hair_back(G,ch),front=L.head(G,ch,{ex:H.EXPR.neutral});
 const a=probes(back.replace('<g ','<g data-probe="root" '))[0],b=probes(front.replace('<g ','<g data-probe="root" '))[0];
 assert.deepEqual(a.M,b.M);
});

test('monster appendages inherit upper-body lean exactly once',()=>{
 const H=loadProto(root),ch={look:'monster',mon:{tail:true,wings:true}},p=H.PROTO.resolvePose(ch,'slump_sit'),G=H.PROTO.geometry(ch,p);
 const slots=probes(H.RIGS.proto({uid:'monster',pose:p,expr:'neutral'},ch)).filter(p=>['wing','tail'].includes(p.name));
 assert.equal(slots.length,3);
 for(const slot of slots)assert.ok(Math.abs(Math.atan2(slot.M[1],slot.M[0])*180/Math.PI-G.lean)<.01,'appendage lean applied twice');
});

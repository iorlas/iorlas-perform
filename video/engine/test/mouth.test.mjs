import test from 'node:test';import assert from 'node:assert/strict';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {loadProto} from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
import {withoutMouth} from '../../rigs/proto/0.1.0/golden/harness/mouth_region.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../rigs/proto/0.1.0');
const canonical=m=>m.replace(/id="[^"]+"|url\(#[^)]+\)/g,'clip');
function aperture(svg){const match=svg.match(/data-aperture="mouth" d="([^"]+)"/);assert.ok(match,'missing visible mouth aperture');
 const n=match[1].match(/-?(?:\d*\.)?\d+/g).map(Number),points=[[n[0],n[1]]];let p=points[0];
 for(let i=2;i<n.length;i+=6){let a=[n[i],n[i+1]],b=[n[i+2],n[i+3]],c=[n[i+4],n[i+5]];
  for(let j=1;j<=30;j++){let t=j/30,u=1-t;points.push([u*u*u*p[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t*t*t*c[0],u*u*u*p[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t*t*t*c[1]])}p=c;
 }
 let area=0;for(let i=0;i<points.length;i++){let a=points[i],b=points[(i+1)%points.length];area+=a[0]*b[1]-b[0]*a[1]}
 return {left:n.slice(0,2),right:n.slice(12,14),area:Math.abs(area/2)};
}

test('paper and Kristina mouths open continuously through the centre with stable corners',()=>{
 const H=loadProto(root);
 for(const look of ['paper','hooded','monster','kristina']){
  let previous=0,corner,areas=[];
  for(let i=1;i<=20;i++){
   const svg=H.RIGS.proto({uid:look,pose:'stand',expr:'neutral',mouth:i/20},{look}),a=aperture(svg);
   if(corner){assert.deepEqual(a.left,corner.left);assert.deepEqual(a.right,corner.right)}else corner=a;
   assert.ok(a.area>previous,look+' opening reverses during speech');areas.push(a.area-previous);previous=a.area;
   assert.match(svg,/data-slot="mouth"[\s\S]*<g clip-path="url\(#/,'mouth contents not clipped');
  }
  assert.ok(Math.max(...areas)/Math.min(...areas)<2,look+' switches abruptly between mouth shapes');
 }
});

test('speech changes only the mouth region of paper-family and Kristina faces',()=>{
 const H=loadProto(root);
 for(const look of ['paper','hooded','monster','kristina']){
  const ch={look},st={uid:look,pose:'stand',expr:'neutral',mouth:0},base=canonical(withoutMouth(H.RIGS.proto(st,ch)));
  for(const mouth of [.1,.25,.45,.7,1])assert.equal(canonical(withoutMouth(H.RIGS.proto({...st,mouth},ch))),base,look+' speech changed the rest of the character');
 }
});

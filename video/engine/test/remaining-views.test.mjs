import test from 'node:test';import assert from 'node:assert/strict';import{fileURLToPath}from 'node:url';import path from 'node:path';import{loadProto}from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
const H=loadProto(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../rigs/proto/0.1.0'));
test('remaining native views are deterministic, scoped and valid across styles',()=>{
 for(const look of ['vadik','mama','mihalych'])for(const style of ['real','serious','stylized','cute'])for(const pose of ['stand_3q','back_view','stand_side'])for(const face of [1,-1]){
  const ch={look,style},p=H.PROTO.resolvePose(ch,pose,{face}),st={pose:p,expr:'neutral',uid:look,mouth:.6};
  const a=H.RIGS.proto(st,ch);assert.equal(a,H.RIGS.proto(st,ch));assert.doesNotMatch(a,/NaN|undefined|Infinity/);
  const ids=[...a.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,look+' '+pose);
  for(const m of a.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(m[1]),m[1]);
  assert.ok(H.RIGS.proto(st,{...ch,hat:'beanie'}).includes('data-slot="hat"'),'headwear retained by view composer');
  const measure=H.PROTO.measure(ch,p);assert.ok(measure.dim.floor>measure.dim.hipY);
  if(pose==='stand_side'&&face<0)assert.ok(a.includes('transform="scale(-1,1)"'));
 }
});
test('rear clothing omits front accessories and profile composition places far arms behind torsos',()=>{
 for(const look of ['vadik','mama','mihalych']){
  const ch=H.PROTO.character({look}),p=H.PROTO.resolvePose(ch,'back_view'),G=H.PROTO.geometry(ch,p);G.pose=p;G.uid='depth';const L=H.LOOKS[look];
  assert.ok(!L.parts.neck(G,ch).includes('translate(2,78)'));
  if(look==='mama')assert.ok(!L.parts.torso(G,ch).includes('stroke-dasharray'));
  if(look==='mihalych')assert.doesNotMatch(L.parts.torso(G,ch),/#3d6fa8|#c0553b/);
  G.pose=H.PROTO.resolvePose(ch,'stand_side');Object.assign(G,H.PROTO.geometry(ch,G.pose));
  const a=L.whole(G,ch,{ex:L.expr.neutral,uid:'depth'}),far=L.parts.arms(G,ch,'L'),near=L.parts.arms(G,ch,'R'),body=L.parts.torso(G,ch);
  assert.ok(a.indexOf(far)<a.indexOf(body));assert.ok(a.indexOf(near)>a.indexOf(body));
  for(const n of ['L','R'])assert.ok(Math.abs(G.A['wr_'+n][0]-G.A['sh_'+n][0])<4,'relaxed profile wrist');
 }
});

test('refined profiles support blinking, gaze and speech while keeping the rest of the head stable',()=>{
 for(const look of ['vadik','mama']){
  const ch=H.PROTO.character({look}),p=H.PROTO.resolvePose(ch,'stand_side'),G=H.PROTO.geometry(ch,p);G.pose=p;G.uid='profile';const L=H.LOOKS[look],base={ex:L.expr.neutral,uid:'profile',t:0,mouth:0};
  const head=st=>L.parts.head(G,ch,st),closed=head(base);
  assert.ok(closed.includes('data-profile-mouth="'+look+'"'));
  for(const mouth of [.1,.4,.7,1]){
   const open=head({...base,mouth});assert.notEqual(open,closed);
   // Mouth group has nested clipping; compare all prefix/suffix artwork around its balanced group.
   function remove(s){const start=s.indexOf('<g data-profile-mouth='),re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;while((m=re.exec(s))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return s.slice(0,start)+'mouth'+s.slice(re.lastIndex)}throw Error('mouth group')}
   assert.equal(remove(open),remove(closed),'speech moved profile features');
  }
  assert.notEqual(head({...base,ex:{...base.ex,shut:1}}),closed,'blink ignored');
  assert.notEqual(head({...base,ex:{...base.ex,gx:1,gy:-.7}}),closed,'gaze ignored');
  const left=H.PROTO.resolvePose(ch,'stand_side',{face:-1}),GL=H.PROTO.geometry(ch,left);GL.pose=left;GL.uid=G.uid;
  assert.equal(L.whole(GL,ch,base),'<g transform="scale(-1,1)">'+L.whole(G,ch,base)+'</g>','whole profile mirror differs');
 }
});

test('profile rear-to-jaw contour has no inward cusp or tangent break',()=>{
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
 function curves(d){
  const t=d.match(/[MLCQZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi);let k=0,p,start,segments=[];
  const point=()=>[Number(t[k++]),Number(t[k++])];
  while(k<t.length){const cmd=t[k++];if(cmd==='M'){p=point();start=p;continue}if(cmd==='Z')break;
   if(cmd==='C'){const a=point(),b=point(),q=point();segments.push({p,a,b,q,in:sub(a,p),out:sub(q,b)});p=q}
   else if(cmd==='Q'){const a=point(),q=point();segments.push({p,a,q,in:sub(a,p),out:sub(q,a)});p=q}
   else if(cmd==='L'){const q=point(),v=sub(q,p);segments.push({p,q,in:v,out:v});p=q}
   else throw Error('Unsupported contour command '+cmd);
  }
  assert.deepEqual(p,start,'skull contour must close at its crown');return segments;
 }
 for(const look of ['vadik','mama']){
  const ch=H.PROTO.character({look}),pose=H.PROTO.resolvePose(ch,'stand_side'),G=H.PROTO.geometry(ch,pose);G.pose=pose;G.uid='contour';
  const d=H.LOOKS[look].parts.head(G,ch,{ex:H.LOOKS[look].expr.neutral,uid:G.uid,mouth:0,t:0}).match(/<path d="([^"]+)"/)[1],ss=curves(d);
  for(let i=0;i<ss.length;i++){
   const a=ss[i],b=ss[(i+1)%ss.length];if(a.q[0]<-5){
    const dot=a.out[0]*b.in[0]+a.out[1]*b.in[1],den=Math.hypot(...a.out)*Math.hypot(...b.in),turn=Math.acos(Math.max(-1,Math.min(1,dot/den)))*180/Math.PI;
    assert.ok(turn<5,`${look}: rear contour tangent break ${turn} at ${a.q}`);
   }
   if(!a.b)continue;
   for(const u of [.1,.25,.5,.75,.9]){
    const v=1-u,pt=[0,1].map(j=>v*v*v*a.p[j]+3*v*v*u*a.a[j]+3*v*u*u*a.b[j]+u*u*u*a.q[j]);if(pt[0]>=-5)continue;
    const d1=[0,1].map(j=>3*v*v*(a.a[j]-a.p[j])+6*v*u*(a.b[j]-a.a[j])+3*u*u*(a.q[j]-a.b[j]));
    const d2=[0,1].map(j=>6*v*(a.b[j]-2*a.a[j]+a.p[j])+6*u*(a.q[j]-2*a.b[j]+a.a[j]));
    assert.ok(cross(d1,d2)>=-1e-6,look+': concave rear/jaw contour');
   }
  }
 }
});

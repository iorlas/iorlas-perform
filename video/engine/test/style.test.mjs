import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
import {verifyRigs,enrichActors,stageScene,RIGS_ROOT,CORE} from '../src/stage.mjs';
import {tmpdir} from 'node:os';
import {measureActor} from '../src/measure.mjs';import {resolveWorld} from '../src/world.mjs';
const root=path.join(RIGS_ROOT,'proto/0.1.0');
function load(world){const context=vm.createContext({window:{__WORLD:world}}),man=verifyRigs(['proto@0.1.0'])[0].manifest;for(const f of [man.module.file,...man.module.also])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context);return context}

test('world defaults, explicit character styles, look fit and prop overrides retain their precedence',()=>{
 const world=resolveWorld({world_id:'storybook',worlds:{storybook:{default_style:'cute'}}}),H=load(world).window.HF;
 assert.equal(H.PROTO.character({}).style,'cute');assert.equal(H.PROTO.character({style:'real'}).style,'real');
 const a=H.PROTO.geometry({look:'paper'}),b=H.PROTO.geometry({look:'paper',style:'real'});assert.ok(a.A.floor_y<b.A.floor_y);
 const p=H.PROTO.geometry({look:'palych'}),custom=H.PROTO.geometry({look:'palych',prop:{heads:{adult_m:6}}});assert.ok(custom.A.floor_y>p.A.floor_y);
 assert.throws(()=>H.PROTO.character({style:'typo'}),/unknown style/);
 assert.throws(()=>resolveWorld({default_style:'typo'}),/unknown world default/);
});

test('actor and shot world contexts agree between placement and engine frames',()=>{
 const world={world_id:'story',worlds:{story:{default_style:'cute'}}};
 const shots={world,actors:[{id:'one',rig:'proto@0.1.0',pose:'stand',char:{look:'paper'}},{id:'two',rig:'proto@0.1.0',pose:'stand',char:{look:'paper',style:'real'}}],
  tracks:[],duration:1,camera:{viewBox:[0,0,1280,720]},shots:[{t0:0,cast:['one','two'],camera:{viewBox:[0,0,1280,720]}}]};
 enrichActors(shots,verifyRigs(['proto@0.1.0']));const context=load(shots.world),H=context.window.HF,calls=[],draw=H.RIGS.proto;
 H.RIGS.proto=(st,ch)=>{calls.push(H.PROTO.measure(ch,st.pose).dim.floor);return draw(st,ch)};
 context.window.__SHOTS=shots;context.window.__MOUTH={};vm.runInContext(fs.readFileSync(CORE,'utf8'),context);context.window.SpikeCore.frame(0);
 assert.equal(calls[0],measureActor(shots.actors[0]).dim.floor);assert.equal(calls[1],measureActor(shots.actors[1]).dim.floor);assert.ok(calls[0]<calls[1]);

});

test('hats coexist with scarves and ponytails; scene tint changes hands across every look',()=>{
 const H=load().window.HF;
 for(const hairStyle of ['scarf','ponytail']){
  const ch=H.PROTO.character({hairStyle,hat:'beanie'}),G=H.PROTO.geometry(ch,H.POSES.stand);G.pose=H.POSES.stand;G.uid=hairStyle;
  const on=H.LOOKS.paper.parts.head(G,ch,{ex:H.EXPR.neutral}),off=H.LOOKS.paper.parts.head(G,{...ch,hat:null},{ex:H.EXPR.neutral});
  assert.ok(on.startsWith(off));assert.match(on,/data-slot="hat"/);
  assert.equal(ch.hairStyle,hairStyle);if(hairStyle==='ponytail')assert.ok(H.LOOKS.paper.parts.hair_back(G,ch).length>100);
 }
 for(const look of Object.keys(H.LOOKS)){
  const ch=H.PROTO.character({look}),G=H.PROTO.geometry(ch,H.POSES.stand);G.pose=H.POSES.stand;G.uid=look;
  const base=H.LOOKS[look].parts.arms(G,ch,{}),tinted=H.LOOKS[look].parts.arms({...G,handTint:'#679cc3'},ch,{});
  assert.notEqual(tinted,base,'tint missing from '+look);
  const head=H.LOOKS[look].parts.head(G,ch,{ex:H.LOOKS[look].expr?.neutral||H.EXPR.neutral});
  const canonical=m=>m.replace(/id="[^"]+"|url\(#[^)]+\)/g,'clip');
  assert.equal(canonical(head),canonical(H.LOOKS[look].parts.head({...G,handTint:'#679cc3'},ch,{ex:H.LOOKS[look].expr?.neutral||H.EXPR.neutral})));
 }
 // Phone shells and other non-skin colours are preserved by the tint operation.
 const source='<path fill="#e2bd98"/><rect fill="#202733"/>';
 const painted=H.PROTO.handPaint(source,'#679cc3',{skin:'#e2bd98'});assert.match(painted,/#202733/);assert.doesNotMatch(painted,/#e2bd98/);
 assert.equal(H.PROTO.handPaint(source,{color:'#679cc3',mix:0},{skin:'#e2bd98'}),source);
 assert.doesNotMatch(H.PROTO.handPaint('<path fill="#000000"/>','#679cc3',{skin:'#000000'}),/#000000/);
});

test('monster tails and wings are independent optional parts behind the body',()=>{
 const H=load().window.HF,ch={look:'monster'},base=H.RIGS.proto({uid:'m',pose:'stand',expr:'neutral'},ch);
 assert.doesNotMatch(base,/data-slot="(tail|wing)"/);
 const added=H.RIGS.proto({uid:'m',pose:'stand',expr:'neutral'},{...ch,mon:{tail:{length:1.8,curl:.7},wings:{span:1.5,fold:.3},horns:1}});
 assert.match(added,/data-slot="tail"/);assert.equal((added.match(/data-slot="wing"/g)||[]).length,2);assert.doesNotMatch(added,/NaN|undefined/);
});


test('a world style-table edit invalidates the staged scene cache',()=>{
 const dir=fs.mkdtempSync(path.join(tmpdir(),'world-style-')),scene=path.join(dir,'input'),pub=path.join(dir,'public');fs.mkdirSync(scene);
 const shots={scene:'style',world:{default_style:'cute',styles:{cute:{sk:.4}}},fps:24,size:[640,360],duration:1,actors:[{id:'paper',rig:'proto@0.1.0',char:{look:'paper'},pose:'stand'}],tracks:[]};
 const opts={engine:'test',adapterVersion:'1',composition:CORE,codec:'test'},facts=verifyRigs(['proto@0.1.0']);
 const stage=()=>{fs.writeFileSync(path.join(scene,'shots.json'),JSON.stringify(shots));return stageScene(pub,scene,facts,opts).key};
 const first=stage();assert.equal(first,stage());shots.world.styles.cute.sk=.55;assert.notEqual(first,stage());
});

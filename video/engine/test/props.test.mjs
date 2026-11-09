import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
import {loadProto} from '../../rigs/proto/0.1.0/golden/harness/load.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../rigs/proto/0.1.0'),video=path.resolve(root,'../../..'),core=fs.readFileSync(new URL('../src/core.js',import.meta.url),'utf8'),registry=JSON.parse(fs.readFileSync(path.join(video,'props/registry.json'),'utf8')).props;
function prop(id,name,at=[100,400]){const d=registry[name];return {id,registry:name,state:d.initial,sprite_viewBox:d.viewBox,anchors_rel:d.anchors,screen_box:d.screen_box,w:d.size_m[0]*200,h:d.size_m[1]*200,at,clock:d.clock,sprites:Object.fromEntries(Object.entries(d.sprites).map(([k,v])=>[k,fs.readFileSync(path.join(video,'props',v),'utf8').split('>').slice(1).join('>').replace(/<\/svg>\s*$/,'')]))}}
function engine(scene){const H=loadProto(root),window={HF:H,__SHOTS:scene,__MOUTH:{}};vm.runInNewContext(core,{window});return {H,C:window.SpikeCore}}
function scene(){return {schema:'shots/2',scene:'props',scene_t0:0,world:{default_style:'real'},fps:30,size:[1280,720],duration:8,background:'#eee',
 actors:[{id:'one',rig:'proto@0.1.0',pose:'stand',char:{look:'paper'},scale:.8,offset:[300,250],pose_override:{R:{h:[1.2,1.6],abs:0,hand:'grip'}}}],tracks:[],props:{cup:prop('cup','mug')},sets:{s:{svg:'<g/>',props:[{id:'cup'}]}},shots:[{id:'a',t0:0,set:'s',cast:['one'],camera:{viewBox:[0,0,1280,720]},prop_state:{cup:{state:'full',owner:{actor:'one',hand:'R'}}}}]}}
function position(svg){const m=svg.match(/data-owner="one:R" transform="translate\(([^,]+),([^\)]+)\) rotate\(([^\)]+)\)/);assert.ok(m);return m.slice(1).map(Number)}
test('held metric props render once, follow measured hands and retain fingers in front',()=>{
 const S=scene(),{H,C}=engine(S),svg=C.frame(0),p=position(svg),m=H.PROTO.measure(S.actors[0].char,'stand',S.actors[0].pose_override).hand_contacts.R;
 assert.equal((svg.match(/data-prop="cup"/g)||[]).length,1);
 assert.ok(Math.abs(p[0]-(300+m.point[0]*.8))<1e-8);assert.ok(Math.abs(p[1]-(250+m.point[1]*.8))<1e-8);
 assert.ok(svg.indexOf('data-prop="cup"')>svg.indexOf('id="prone"'));assert.ok(svg.includes('data-slot="grip-fingers"'));
 S.shots[0].prop_state.cup.owner=null;assert.notEqual(C.frame(0),svg);
});
test('held props mirror with their source hand and carry into a set that lacks the original prop',()=>{
 for(const look of ['paper','vadik','mama','mihalych','kristina']){
  const S=scene();S.actors[0].char={look};S.actors[0].pose='stand_side';S.actors[0].pose_override={R:{h:[1,1.5],hand:'grip',abs:0}};
  const {C}=engine(S),right=position(C.frame(0));S.actors[0].pose_override.face=-1;const left=position(C.frame(0));
  assert.ok(Math.abs(left[0]+right[0]-600)<1e-7,look);assert.ok(Math.abs(left[1]-right[1])<1e-7,look);
  S.sets.s.props=[];assert.ok(C.frame(0).includes('data-prop="cup"'));
 }
});
test('metric clocks change hands and screens keep their progress across cuts and scene clocks',()=>{
 const S=scene();S.actors=[];S.props={clock:prop('clock','clock'),tv:prop('tv','tv')};S.sets.s.props=[{id:'clock'},{id:'tv'}];
 S.screens={loading:{kind:'bar',from:0,to:1,dur:10}};S.shots[0].cast=[];
 S.shots[0].prop_state={clock:{state:'running',clock:'02:40'},tv:{state:'on',screen:'loading',screen_started_abs:0}};
 S.shots.push({...S.shots[0],id:'b',t0:4,prop_state:{clock:{state:'running',clock:'02:41'},tv:{state:'on',screen:'loading',screen_started_abs:0}}});
 const {C}=engine(S);assert.ok(C.frame(4).includes('40 %'));assert.notEqual(C.frame(0),C.frame(4));
 S.scene_t0=8;S.shots[0].prop_state.tv.screen_started_abs=6;assert.ok(C.frame(0).includes('20 %'));
});


test('a carried object follows root travel with its owner',()=>{
 const S=scene();S.actors[0].motion={from:[300,250],to:[500,250],t0:0,t1:4};
 const {C}=engine(S),a=position(C.frame(0)),b=position(C.frame(2));
 assert.ok(Math.abs(b[0]-a[0]-100)<1e-8);
 assert.ok(Math.abs(b[1]-a[1])<1e-8);
});

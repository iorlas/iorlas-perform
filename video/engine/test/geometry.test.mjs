import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { measureActor } from '../src/measure.mjs';
import { enrichActors, RIGS_ROOT, verifyRigs, CORE } from '../src/stage.mjs';

const actor = (id, extra = {}) => ({ id, rig: 'proto@0.1.0', pose: 'stand', char: { look: id, body: 'adult_f' }, ...extra });

test('measurement follows the exact loaded skeleton, including height and nested pose overrides', () => {
  const a = actor('kristina', { char: { look: 'kristina', body: 'adult_f', height: 1.3 }, pose_override: { legs: { mode: 'sit' } } });
  const result = measureActor(a, { pose_override: { legs: { spread: .5 } } });
  assert.equal(result.seated_pose, true);
  const standing = measureActor({ ...a, pose_override: {} });
  assert.ok(result.dim.floor < standing.dim.floor);
  assert.equal(result.dim.hipY, standing.dim.hipY);
  assert.equal(standing.dim.hand_unit, 64 * 1.3);
  assert.throws(() => measureActor(a, { pose: '__missing' }), /unknown pose/);
});

test('the engine resolves each actor own look expression and passes its character data', () => {
  const shots = { actors: [actor('kristina'), actor('friend')], tracks: [],
    duration: 2, camera: { viewBox: [0, 0, 1280, 720] }, background: '#eee',
    shots: [{ t0: 0, cast: ['kristina', 'friend'], camera: { viewBox: [0, 0, 1280, 720] } }] };
  shots.actors[0].expr = 'smile'; shots.actors[1].expr = 'panic';
  const facts = verifyRigs(shots.actors.map(a => a.rig));enrichActors(shots, facts);
  const window = { __SHOTS: shots, __MOUTH: {} }, context = vm.createContext({ window });
  const man = facts[0].manifest;
  for (const f of [man.module.file, ...man.module.also]) vm.runInContext(readFileSync(join(RIGS_ROOT, 'proto/0.1.0', f), 'utf8'), context);
  const H = window.HF, calls = [], draw = H.RIGS.proto;
  H.RIGS.proto = (st, ch) => { calls.push({ st, ch });return draw(st, ch); };
  vm.runInContext(readFileSync(CORE, 'utf8'), context);
  const svg = window.SpikeCore.frame(0);
  assert.equal(calls[0].st.expr.mc, H.LOOKS.kristina.expr.smile.mc);
  assert.equal(calls[1].st.expr.trap, 1);
  assert.equal(calls[1].st.expr.irs, H.LOOKS.friend.expr.panic.irs);
  assert.equal(calls[0].ch.look, 'kristina');assert.equal(calls[1].ch.look, 'friend');
  assert.doesNotMatch(svg, /NaN|undefined/);
  // A tracked expression must use the same per-look table, including interpolation.
  shots.tracks.push({actor:'friend',channel:'expr',blend:.25,keys:[{t:0,value:'neutral'},{t:1,value:'smile'}]});
  calls.length=0;window.SpikeCore.frame(1.25);
  assert.equal(calls[1].st.expr.mc, H.LOOKS.friend.expr.smile.mc);
});


test('look-specific walk and seated poses resolve through engine tracks without forced easing', () => {
  const shots={actors:[actor('friend')],tracks:[{actor:'friend',channel:'pose',blend:0,keys:[{t:0,value:'walk_f0'},{t:1,value:'walk_f4'},{t:2,value:'sit_side'}]}],duration:3,
    camera:{viewBox:[0,0,1280,720]},background:'#eee',shots:[{t0:0,cast:['friend'],camera:{viewBox:[0,0,1280,720]}}]};
  const facts=verifyRigs(['proto@0.1.0']),context=vm.createContext({window:{__SHOTS:shots,__MOUTH:{}}});
  for(const f of [facts[0].manifest.module.file,...facts[0].manifest.module.also])vm.runInContext(readFileSync(join(RIGS_ROOT,'proto/0.1.0',f),'utf8'),context);
  const H=context.window.HF,draw=H.RIGS.proto,calls=[];H.RIGS.proto=(st,ch)=>{calls.push(st);return draw(st,ch)};
  vm.runInContext(readFileSync(CORE,'utf8'),context);
  for(const [t,name]of [[0,'walk_f0'],[1,'walk_f4'],[2,'sit_side']]){
    calls.length=0;assert.doesNotMatch(context.window.SpikeCore.frame(t),/NaN|undefined/);
    assert.equal(calls[0].pose.gait.nx,H.LOOKS.friend.poses[name].gait.nx);
  }
  assert.equal(measureActor(actor('friend'),{pose:'sit_side'}).seated_pose,true);
});


test('partial segment overrides preserve unspecified default and look proportions',()=>{
  const a=actor('paper'),base=measureActor(a),custom=measureActor({...a,char:{...a.char,prop:{arm:{upper:.22},split:{torso:.45}}}});
  assert.equal(custom.dim.FA,base.dim.FA);assert.ok(custom.dim.UA>base.dim.UA);assert.ok(custom.dim.hipY>base.dim.hipY);assert.ok(Number.isFinite(custom.dim.floor));
  const p=actor('palych'),original=measureActor(p),changed=measureActor({...p,char:{...p.char,prop:{arm:{upper:.22}}}});
  assert.equal(changed.dim.FA,original.dim.FA);assert.ok(changed.dim.UA>original.dim.UA);
});

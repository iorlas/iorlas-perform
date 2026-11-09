// Dependency-free engine preview: verified shots.json -> SVG frames for rsvg-convert.
// node video/engine/demo/render_frames.mjs SCENE_DIR OUT_DIR [FPS=12]
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { verifyRigs, enrichActors, RIGS_ROOT, CORE, PRELUDE } from '../src/stage.mjs';
const [sceneDir, out, fpsArg = '12'] = process.argv.slice(2), fps = Number(fpsArg);
if (!sceneDir || !out || !(fps > 0)) throw new Error('usage: render_frames.mjs SCENE_DIR OUT_DIR [FPS=12]');
const shots = JSON.parse(readFileSync(join(sceneDir, 'shots.json'), 'utf8'));
enrichActors(shots, verifyRigs(shots.actors.map(a => a.rig)));
const window = { HF: {}, __SHOTS: shots, __WORLD: shots.world, __MOUTH: {} }, context = vm.createContext({ window, HF: window.HF });
vm.runInContext(readFileSync(PRELUDE, 'utf8'), context);
for (const a of shots.actors) {
  if (a.mouth) window.__MOUTH[a.id] = JSON.parse(readFileSync(join(sceneDir, a.mouth), 'utf8'));
  const [id, version] = a.rig.split('@');window.HF.SNAP ||= {};
  if (window.HF.SNAP[id]) continue;
  for (const file of [a.art, ...a.also]) vm.runInContext(readFileSync(join(RIGS_ROOT, id, version, file), 'utf8'), context);
  const H = window.HF;H.SNAP[id] = { draw: H.RIGS?.[id], expr: H.EXPR_F?.[id], poses: H.POSES_F };
}
vm.runInContext(readFileSync(CORE, 'utf8'), context);
mkdirSync(out, {recursive:true});
const cameraLog=[];
for (let i = 0; i < Math.round(shots.duration * fps); i++) {
  const t = i / fps, C = window.SpikeCore;
  cameraLog.push({t,viewBox:Array.from(C.viewBox(t))});
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${shots.size[0]}" height="${shots.size[1]}" viewBox="${C.viewBox(t).join(' ')}">${C.bg()+C.frame(t)}</svg>`;
  if (/NaN|undefined/.test(svg)) throw new Error(`invalid frame ${i}`);
  writeFileSync(join(out, `${String(i).padStart(4,'0')}.svg`), svg);
}
writeFileSync(join(out,'camera_log.json'),JSON.stringify(cameraLog,null,1));
console.log(JSON.stringify({frames:Math.round(shots.duration*fps),fps,out}));

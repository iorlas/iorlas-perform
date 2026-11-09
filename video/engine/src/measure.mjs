// Resolve actor dimensions using the same verified rig code that draws the actor.
// CLI: JSON {actor, spec?} on stdin -> JSON {dim, pose, seated_pose} on stdout.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import {resolveWorld} from './world.mjs';
import { RIGS_ROOT, verifyRigs } from './stage.mjs';

export function measureActor(actor, spec = {}, rigsRoot = RIGS_ROOT) {
  const [fact] = verifyRigs([actor.rig], rigsRoot), man = fact.manifest;
  const entry = man.module.registers.measure;
  if (!entry) return { dim: man.dim };
  const context = vm.createContext({ window: {__WORLD:resolveWorld(spec.world??actor.world)} });
  for (const file of [man.module.file, ...(man.module.also || [])]) {
    vm.runInContext(readFileSync(join(rigsRoot, fact.id, fact.version, file), 'utf8'), context, { timeout: 5000 });
  }
  let measure = context.window;
  for (const part of entry.split('.')) measure = measure[part];
  if (typeof measure !== 'function') throw new Error(`rig ${actor.rig}: measurement export ${entry} is missing`);
  const pose = spec.pose || (spec.seated_on ? 'sit' : actor.pose || man.poses[0]);
  const merge = (a, b) => { for (const k of Object.keys(b)) {
    if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) a[k] = merge(a[k] || {}, b[k]);
    else a[k] = b[k];
  } return a; };
  const override = merge(structuredClone(actor.pose_override || {}), spec.pose_override || {});
  return { ...measure(actor.char || {}, pose, override), pose };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { actor, spec } = JSON.parse(readFileSync(0, 'utf8'));
    console.log(JSON.stringify(measureActor(actor, spec)));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}

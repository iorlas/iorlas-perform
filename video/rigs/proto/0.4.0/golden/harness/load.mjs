// Loads the proto rig the way the engine will: core module, then every look file named in rig.json module.also.
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
export function loadProto(root) {
  const man = JSON.parse(fs.readFileSync(path.join(root, "rig.json"), "utf8"));
  const window = {};
  for (const f of [man.module.file, ...(man.module.also || [])]) vm.runInNewContext(fs.readFileSync(path.join(root, f), "utf8"), { window }), 0;
  return window.HF;
}

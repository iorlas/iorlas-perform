// Contact sheet + metrics for the proto rig, with no browser and no npm packages: the art module only needs a `window` object.
//   node sheet.mjs                 -> ../contact_sheet.png (needs rsvg-convert) and ../contact_sheet.svg
//   node sheet.mjs --json          -> metrics for every variant as JSON (used by tests/test_proto_rig.py)
//   --pose NAME   pose for the sheet (default stand)   --expr NAME
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import vm from "node:vm"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url"; import { loadProto } from "./load.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; };
const HF = loadProto(root), vars = JSON.parse(fs.readFileSync(path.join(root, "variants/variants.json"), "utf8")).characters;
const pose = arg("--pose", "stand"), expr = arg("--expr", "neutral"), grid = arg("--grid", "characters"), who = vars.find((v) => v.name === arg("--who", vars[0].name));
if (process.argv.includes("--json")) {
  const out = vars.map((v) => {
    const g = HF.PROTO.geometry(v, HF.POSES[pose]), A = g.A, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    return { name: v.name, body: v.body || "adult_m", head_px: g.head, hand_len: g.hand.len, palm: g.hand.palm, stature_px: -A.head_top[1] + A.floor_y, arm_upper: d(A.sh_L, A.el_L), arm_fore: d(A.el_L, A.wr_L), anchors: A };
  });
  console.log(JSON.stringify(out)); process.exit(0);
}
function emit(svg, name) { // svg stays out of the rig dir: the lock hashes every file there except golden png
  const tmpSvg = path.join(os.tmpdir(), `proto_${name}_${process.pid}.svg`), png = path.join(root, "golden", name + ".png");
  fs.writeFileSync(tmpSvg, svg); execFileSync("rsvg-convert", [tmpSvg, "-o", png]); fs.unlinkSync(tmpSvg); console.log(png); process.exit(0);
}
const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#ece4d2"/>${body}</svg>`;
if (grid === "poses") {
  const ch = HF.PROTO.define(who.name, who), names = Object.keys(HF.POSES), cols = 4, cw = 330, rh = 570; let b = "";
  names.forEach((n, i) => { const x = (i % cols) * cw + cw / 2, y = Math.floor(i / cols) * rh + 100; b += `<g transform="translate(${x},${y + 20})">${HF.RIGS.proto({ uid: i, pose: n, expr: "neutral" }, ch)}</g><text x="${x}" y="${Math.floor(i / cols) * rh + rh - 12}" text-anchor="middle" font-family="Helvetica" font-size="15" fill="#3a3a3a">${n}</text>`; });
  emit(wrap(cols * cw, Math.ceil(names.length / cols) * rh, b), arg("--out", "grid_poses"));
}
if (grid === "faces") {
  const ch = HF.PROTO.define(who.name, who), names = Object.keys(HF.EXPR), cols = 4, cw = 220, rh = 230; let b = "";
  names.forEach((n, i) => { const x = (i % cols) * cw, y = Math.floor(i / cols) * rh; b += `<svg x="${x}" y="${y}" width="${cw}" height="${rh - 26}" viewBox="-62 -92 124 112">${HF.RIGS.proto({ uid: "f" + i, pose: "stand", expr: n }, ch)}</svg><text x="${x + cw / 2}" y="${y + rh - 8}" text-anchor="middle" font-family="Helvetica" font-size="15" fill="#3a3a3a">${n}</text>`; });
  emit(wrap(cols * cw, Math.ceil(names.length / cols) * rh, b), arg("--out", "grid_faces"));
}
if (grid === "hands") {
  const ch = HF.PROTO.define(who.name, who), kinds = HF.PROTO.HAND_KINDS, cw = 190; let b = "";
  kinds.forEach((k, i) => { ["L", "R"].forEach((sd, j) => { b += `<g transform="translate(${i * cw + 50 + j * 90},40) scale(1.7)">${HF.PROTO.handKind(ch, k, sd)}</g>`; }); b += `<text x="${i * cw + 95}" y="200" text-anchor="middle" font-family="Helvetica" font-size="15" fill="#3a3a3a">${k}</text>`; });
  emit(wrap(kinds.length * cw, 215, b), arg("--out", "grid_hands"));
}
if (process.argv.includes("--hand-svgs")) { // one svg per hand kind and side, wrist at (100,20), for the hand-size test
  const dir = arg("--hand-svgs", "."), ch = HF.PROTO.define(who.name, who);
  for (const k of HF.PROTO.HAND_KINDS) for (const sd of ["L", "R"]) fs.writeFileSync(path.join(dir, `hand_${k}_${sd}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="140" viewBox="0 0 200 140"><g transform="translate(100,20)">${HF.PROTO.handKind(ch, k, sd)}</g></svg>`);
  console.log(HF.PROTO.HAND_KINDS.join(",")); process.exit(0);
}
const W = 300, Hh = 560, cols = 4, rows = Math.ceil(vars.length / cols);
let body = "";
vars.forEach((v, i) => {
  const ch = HF.PROTO.define(v.name, v), g = HF.PROTO.geometry(ch, HF.POSES[pose]);
  const x = (i % cols) * W + W / 2, y = Math.floor(i / cols) * Hh + 90 - g.A.head_top[1] * (ch.height || 1) * 0 + 60;
  const floor = g.A.floor_y * (ch.height || 1), top = y; // neck base at (x, y); floor line drawn at its real distance
  body += `<g transform="translate(${x},${y})">${HF.RIGS.proto({ uid: i, pose, expr }, ch)}</g><rect x="${x - 70}" y="${y + floor}" width="140" height="2" fill="#bdb6a6"/><text x="${x}" y="${y + floor + 26}" text-anchor="middle" font-family="Helvetica" font-size="15" fill="#3a3a3a">${v.name}</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W * cols}" height="${Hh * rows}" viewBox="0 0 ${W * cols} ${Hh * rows}"><rect width="100%" height="100%" fill="#ece4d2"/>${body}</svg>`;
const name = arg("--out", "contact_sheet"), tmpSvg = path.join(os.tmpdir(), `proto_${name}_${process.pid}.svg`); // svg stays out of the rig dir: the lock hashes every file there except golden png
fs.writeFileSync(tmpSvg, svg); execFileSync("rsvg-convert", [tmpSvg, "-o", path.join(root, "golden", name + ".png")]); fs.unlinkSync(tmpSvg); console.log(path.join(root, "golden", name + ".png"));

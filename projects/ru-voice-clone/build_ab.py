"""Build the A/B comparison from ab/s2/*.wav and ab/drama3/*.wav (same turns).

Writes:
  ab/alternating.wav  per line: one beep + S2, then two beeps + Drama 3
  ab/index.html       a page with players side by side, per line and full

Usage: python build_ab.py scene.txt
"""
import html
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

AB = Path(__file__).parent / "ab"
SR = 44100


def beep(n: int) -> np.ndarray:
    t = np.arange(int(0.08 * SR)) / SR
    tone = 0.2 * np.sin(2 * np.pi * 880 * t).astype(np.float32)
    gap = np.zeros(int(0.08 * SR), dtype=np.float32)
    return np.concatenate([np.concatenate([tone, gap]) for _ in range(n)] + [np.zeros(int(0.25 * SR), np.float32)])


names = sorted(p.name for p in (AB / "s2").glob("*.wav"))
texts = {}
n = 0
for line in Path(sys.argv[1]).read_text().splitlines():
    line = line.strip()
    if not line or line.startswith("#"):
        continue
    n += 1
    if m := re.match(r"^([\w-]+)\s*:\s*(.+)$", line):
        texts[f"{n:02d}_{m[1]}.wav"] = (m[1], m[2])

pieces = []
for name in names:
    a, _ = sf.read(AB / "s2" / name, dtype="float32")
    b, _ = sf.read(AB / "drama3" / name, dtype="float32")
    pieces += [beep(1), a, np.zeros(int(0.6 * SR), np.float32), beep(2), b, np.zeros(int(1.2 * SR), np.float32)]
sf.write(AB / "alternating.wav", np.concatenate(pieces), SR)

rows = "\n".join(
    f"<tr><td><b>{html.escape(texts[nm][0])}</b><br>{html.escape(texts[nm][1])}</td>"
    f'<td><audio controls preload="none" src="s2/{nm}"></audio></td>'
    f'<td><audio controls preload="none" src="drama3/{nm}"></audio></td></tr>'
    for nm in names
)
page = f"""<!doctype html><meta charset="utf-8"><title>S2 vs Drama 3</title>
<style>
body{{font:15px system-ui;margin:24px;max-width:1100px;background:#fff;color:#111}}
@media (prefers-color-scheme:dark){{body{{background:#161616;color:#eee}}}}
table{{border-collapse:collapse;width:100%}} td,th{{padding:8px;border-bottom:1px solid #8884;vertical-align:middle}}
th{{text-align:left}} audio{{width:260px}}
</style>
<h1>Fish S2 Pro vs Drama 3 (3-bit), same scene, same tags</h1>
<table>
<tr><th>full scene</th><th>S2, line by line</th><th>Drama 3, line by line</th></tr>
<tr><td>stitched, 0.35 s gap, speed 1.1</td>
<td><audio controls preload="none" src="s2_lines.wav"></audio></td>
<td><audio controls preload="none" src="drama3_lines.wav"></audio></td></tr>
<tr><td>Drama 3 one pass, all voices at once</td><td></td>
<td><audio controls preload="none" src="drama3_onepass.wav"></audio></td></tr>
</table>
<h2>Per line</h2>
<table><tr><th>line</th><th>S2</th><th>Drama 3</th></tr>
{rows}
</table>
"""
(AB / "index.html").write_text(page)
print(f"{AB / 'alternating.wav'}: {sum(len(p) for p in pieces) / SR:.1f}s, {len(names)} lines")
print(AB / "index.html")

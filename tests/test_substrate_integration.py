"""Exercise independent-world authoring through both real-timeline format paths."""
import importlib.util
import json
import hashlib
import subprocess
import sys
from pathlib import Path

import pytest
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import scenario
import videogates
import videopreprod
import videoretime
import videosubs

spec = importlib.util.spec_from_file_location('build_substrate', ROOT / 'video/engine/demo/build_substrate.py')
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)

@pytest.mark.parametrize('portrait', [False, True])
def test_independent_world_real_timeline_and_native_format(tmp_path, portrait):
    builder.build(tmp_path)
    src = tmp_path / 'scenario.md'
    entries = json.loads((tmp_path / 'timeline.json').read_text())
    entries, match = videoretime.real_entries(entries, scenario.load(src), False)
    assert match['matched'] == 10
    fmt = videopreprod.load_format(str(tmp_path / 'portrait-30s.json') if portrait else 'landscape-720')
    plan = videopreprod.prepare(src, tmp_path / 'plan', fmt=fmt, entries=entries, captions=True)
    assert plan['fatal'] is None
    assert videogates.run(plan) == []
    shots = next(iter(plan['shots'].values()))
    assert shots['size'] == fmt['size']
    assert {a['id'] for a in shots['actors']} == {'anna', 'boris'}
    for shot in shots['shots']:
        view = shot['camera']['viewBox']
        assert view[2] / view[3] == pytest.approx(fmt['size'][0] / fmt['size'][1], rel=5e-5)
    assert shots['caption_style']['y'] <= fmt['subtitle']['y'][1]
    assert shots['shots'][1]['prop_state']['cup']['owner'] == {'actor': 'boris', 'hand': 'R'}
    assert shots['shots'][2]['prop_state']['cup']['owner'] == {'actor': 'boris', 'hand': 'R'}
    frames = tmp_path / 'svg'
    subprocess.run(['node', str(ROOT / 'video/engine/demo/render_frames.mjs'), str(plan['groups'][0]['dir']), str(frames), '1'], check=True, capture_output=True)
    expected = json.loads((ROOT / 'video/engine/test/golden/substrate.sha256.json').read_text())['portrait' if portrait else 'landscape']
    actual = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(frames.glob('*.svg'))}
    assert actual == expected



def test_caption_short_word_does_not_overflow_an_existing_line():
    lines = videosubs.chunks('Спасибо. Только не открывай дверь.', 18)
    assert [' '.join(line) for line in lines] == ['Спасибо. Только', 'не открывай дверь.']
    assert all(len(' '.join(line)) <= 18 for line in lines)


def test_frame_centered_captions_keep_symmetric_clearance_from_platform_ui():
    fmt=videopreprod.load_format('shorts-1080') if (videopreprod.FORMATS/'shorts-1080.json').exists() else {'zones':{'left':0,'right':.15},'subtitle':{'y':[.55,.7]}}
    fmt['caption_style']={'align':'frame','theme':'paper'}
    style=videopreprod.caption_style(fmt)
    assert style['x']==.5
    assert style['theme']=='paper'
    assert style['x']-style['max_width']/2 >= fmt['zones'].get('left',0)+.029
    assert style['x']+style['max_width']/2 <= 1-fmt['zones'].get('right',0)-.029

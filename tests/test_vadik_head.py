"""Original Vadik head fidelity after normalization to proto head units."""
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
RIG = ROOT / 'video/rigs/proto/0.1.0'


@pytest.mark.skipif(shutil.which('rsvg-convert') is None, reason='rsvg-convert not installed')
def test_vadik_head_matches_frozen_original(tmp_path):
    subprocess.run(['node', str(RIG / 'golden/harness/vadik_qa.mjs'), str(tmp_path)], check=True)
    pairs = list(tmp_path.glob('*_actual.svg'))
    assert len(pairs) == 72
    for actual in pairs:
        expected = actual.with_name(actual.name.replace('_actual', '_expected'))
        for svg in (actual, expected):
            subprocess.run(['rsvg-convert', str(svg), '-o', str(svg.with_suffix('.png'))], check=True)
        assert actual.with_suffix('.png').read_bytes() == expected.with_suffix('.png').read_bytes(), actual.name

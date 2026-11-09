"""Native view fidelity and composition for the remaining proto cast."""
import shutil
import subprocess
from pathlib import Path
import pytest
ROOT=Path(__file__).resolve().parent.parent
RIG=ROOT/'video/rigs/proto/0.1.0'

@pytest.mark.skipif(shutil.which('rsvg-convert') is None,reason='rsvg-convert not installed')
def test_remaining_heads_match_original_view_parts(tmp_path):
    subprocess.run(['node',str(RIG/'golden/harness/remaining_views_qa.mjs'),str(tmp_path)],check=True)
    pairs=list(tmp_path.glob('*_actual.svg'))
    assert len(pairs)==30  # Mama profile is intentionally refined; other views retain frozen pixels.
    for actual in pairs:
        expected=actual.with_name(actual.name.replace('_actual','_expected'))
        for svg in (actual,expected):
            subprocess.run(['rsvg-convert',str(svg),'-o',str(svg.with_suffix('.png'))],check=True)
        assert actual.with_suffix('.png').read_bytes()==expected.with_suffix('.png').read_bytes(),actual.name


@pytest.mark.skipif(shutil.which('rsvg-convert') is None,reason='rsvg-convert not installed')
def test_profile_skull_crown_and_chin_stay_aligned_with_the_front(tmp_path):
    # Geometry regression, not an artistic-quality test: a view change must not lift/shorten the head.
    from test_proto_rig import _alpha_bbox
    subprocess.run(['node',str(RIG/'golden/harness/skull_qa.mjs'),str(tmp_path)],check=True)
    for look in ('vadik','mama'):
        boxes=[]
        for pose in ('stand','stand_side'):
            svg=tmp_path/f'{look}_{pose}.svg';png=svg.with_suffix('.png')
            subprocess.run(['rsvg-convert',str(svg),'-o',str(png)],check=True)
            boxes.append(_alpha_bbox(png))
        front,side=boxes
        assert abs(front[1]-side[1])<=2,(look,'crown',boxes)
        assert abs(front[3]-side[3])<=2,(look,'chin',boxes)
        fw=front[2]-front[0];sw=side[2]-side[0]
        assert .95*fw<=sw<=1.3*fw,(look,'depth',boxes)

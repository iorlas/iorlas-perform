"""Silent scenes, independent sound, clock coverage and legacy isolation."""

import copy
import json
import sys
from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import videodesign  # noqa: E402
import videofilm  # noqa: E402
import videoplan  # noqa: E402
import videopreprod  # noqa: E402
import videosubs  # noqa: E402


def film():
    return {
        "schema": "film-timeline/1",
        "fps": 30,
        "frames": 180,
        "scenes": [
            {
                "title": "Silent opening",
                "f0": 0,
                "f1": 60,
                "events": [
                    {"id": "look", "kind": "action", "frame": 0, "action": "A hand meets ice"},
                    {"id": "tap", "kind": "sound", "frame": 30, "frames": 3, "sfx": "tap"},
                ],
            },
            {
                "title": "Speech",
                "f0": 60,
                "f1": 120,
                "events": [{"id": "reply", "kind": "speech", "frame": 15, "frames": 30, "voice": "guide", "text": "Here."}],
            },
            {
                "title": "Silent aftermath",
                "f0": 120,
                "f1": 180,
                "events": [
                    {"id": "turn", "kind": "action", "frame": 0, "action": "They turn"},
                    {"id": "door", "kind": "sound", "frame": 30, "frames": 6, "sfx": "door"},
                ],
            },
        ],
    }


def sheet(tl: dict[str, Any]):
    return {
        "fps": 30,
        "size": [320, 180],
        "camera": {"viewBox": [0, 0, 320, 180]},
        "cast": {"guide": {"actor": "person"}},
        "scenes": {
            s["title"]: {"actors": [{"id": "person", "rig": "unused@0.0.0"}], "cues": [], "camera": {"viewBox": [0, 0, 320, 180]}}
            for s in tl["scenes"]
        },
    }


def test_silent_scenes_remain_silent_and_partition_every_frame():
    source = film()
    original = copy.deepcopy(source)
    tl = videofilm.timeline(source)
    assert source == original
    assert [s["turns"] for s in tl["scenes"]] == [[], [1], []]
    assert [videodesign.beats(tl, s) for s in tl["scenes"]] == [[0, 1], [2], [3, 4]]
    for fps in (30, 15, 24):
        groups = videoplan.segment(tl, {"fps": fps, "lead": 999})
        assert [(g["f0"], g["f1"]) for g in groups] == [(0, 2 * fps), (2 * fps, 4 * fps), (4 * fps, 6 * fps)]
        assert sum(g["frames"] for g in groups) == 6 * fps
    assert tl["entries"][1]["start"] == 1
    assert tl["entries"][4]["start"] == 5
    assert len(videofilm.speech_scenario(tl).turns) == 1


def test_mouths_and_captions_are_driven_only_by_real_speech(tmp_path: Path):
    tl = videofilm.timeline(film())
    sh = sheet(tl)
    # A loud bed/effect everywhere must never animate silent characters' mouths.
    groups = videoplan.plan(tl, sh, None, tmp_path, wav=(300, [0.8] * 1800))
    for i, g in enumerate(groups):
        mouth = json.loads((g["dir"] / "mouth_person.json").read_text())["samples"]
        captions = videosubs.captions(tl["entries"], g["turns"], g["t0"], 42)
        if i == 1:
            assert any(mouth) and captions
            assert captions[0]["t0"] == 0.5
            assert not any(mouth[:10]) and not any(mouth[50:])
        else:
            assert mouth == [0] * 60 and captions == []


def test_preproduction_compiles_silent_action_beats_through_existing_design(tmp_path: Path):
    source = tmp_path / "test.film.json"
    source.write_text(json.dumps(film()))
    design = {
        "schema": "scene-design/2",
        "offscreen": ["guide"],
        "stage": {"H": 500, "floor": 620},
        "cast": {},
        "sets": {"room": {"objects": [], "regions": {"spot": [600, 300, 40, 40]}}},
        "scenes": {
            s["title"]: {
                "set": "room",
                "shots": [
                    {"id": str(i), "beats": [i + 1], "frame": "insert", "focus": "spot", "subjects": ["spot"], "cast": [], "lead": 0}
                    for i in range(len(s["events"]))
                ],
            }
            for s in film()["scenes"]
        },
    }
    back = tmp_path / "room.svg"
    back.write_text('<svg xmlns="http://www.w3.org/2000/svg"><rect width="1280" height="720" fill="#789"/></svg>')
    design["sets"]["room"]["svg_file"] = str(back.with_suffix(""))
    design["sets"]["room"]["front_svg"] = '<path d="M0,400 H1280 V720 H0Z" fill="#657"/>'
    source.with_suffix(".design.json").write_text(json.dumps(design))
    p = videopreprod.prepare(source, tmp_path / "pre", captions=True)
    assert p["fatal"] is None
    assert len(p["groups"]) == 3
    assert p["shots"]["s01"]["shots"][1]["t0"] == 1
    assert p["shots"]["s03"]["shots"][1]["t0"] == 1
    assert p["shots"]["s01"]["captions"] == []
    assert p["shots"]["s01"]["sets"]["room"]["front"] == design["sets"]["room"]["front_svg"]


@pytest.mark.parametrize(
    "change,match",
    [
        (lambda f: f["scenes"][1].update(f0=61), "contiguous"),
        (lambda f: f["scenes"][1].update(f0=59), "contiguous"),
        (lambda f: f["scenes"][-1].update(f1=179), "cover every"),
        (lambda f: f["scenes"][0].update(f1=0), "integer"),
        (lambda f: f["scenes"][1]["events"][0].update(frames=60), "outside"),
        (lambda f: f["scenes"][0]["events"][0].update(frame=-1), "integer"),
        (lambda f: f["scenes"][0]["events"][0].update(frame=True), "integer"),
        (lambda f: f["scenes"][0]["events"][0].update(frame=0.5), "integer"),
        (lambda f: f["scenes"][2].update(title="Speech"), "unique"),
        (lambda f: f["scenes"][2]["events"][0].update(id="look"), "unique"),
        (lambda f: f["scenes"][0]["events"][0].update(kind="bed"), "unknown"),
        (lambda f: f["scenes"][0]["events"][0].update(turn=1), "reserved"),
        (lambda f: f["scenes"][1]["events"][0].update(text=""), "nonempty"),
        (lambda f: f.update(fps=0), "integer"),
    ],
)
def test_bad_authoring_is_rejected(change: Callable[[dict[str, Any]], None], match: str):
    f = film()
    change(f)
    with pytest.raises(ValueError, match=match):
        videofilm.timeline(f)


def test_audio_must_cover_the_authored_picture():
    with pytest.raises(ValueError, match="duration mismatch"):
        videofilm.timeline(film(), audio_duration=5.9)
    assert videofilm.timeline(film(), audio_duration=6)["duration"] == 6


def test_empty_silent_scene_is_supported_with_direct_sheet(tmp_path: Path):
    f = film()
    f["scenes"][0]["events"] = []
    tl = videofilm.timeline(f)
    assert videodesign.beats(tl, tl["scenes"][0]) == []
    assert len(videoplan.plan(tl, sheet(tl), None, tmp_path, wav=(24000, []))) == 3


def test_legacy_speech_segmentation_still_uses_its_original_lead():
    entries = [
        {"turn": 1, "scene": "A", "voice": "guide", "text": "Hi", "start": 0.4, "end": 1.5},
        {"turn": 2, "scene": "B", "voice": "guide", "text": "Bye", "start": 3.0, "end": 4.0},
    ]
    tl = videoplan.timeline_v2(entries, audio="old.wav", duration=5, sr=24000)
    assert "timing" not in tl
    g = videoplan.segment(tl, {"fps": 30})
    assert [(x["f0"], x["f1"]) for x in g] == [(0, 81), (81, 150)]


def test_still_preview_loads_every_verified_appearance_module():
    import videostills

    shots = {"actors": [{"id": "person", "rig": "proto@0.2.0"}]}
    modules = videostills.rig_scripts(shots)
    manifest = json.loads((ROOT / "video/rigs/proto/0.2.0/rig.json").read_text())
    expected = [manifest["module"]["file"], *manifest["module"].get("also", [])]
    assert [str(p.relative_to(ROOT / "video/rigs/proto/0.2.0")) for _, p in modules] == expected
    assert modules[-1][1].name == "appearance.js"


def test_browser_preview_refuses_javascript_failure(tmp_path: Path):
    import videostills

    try:
        videostills.chrome_path()
    except RuntimeError:
        pytest.skip("Chrome unavailable")
    broken = '<script>document.documentElement.setAttribute("data-render-error","deliberate failure");</script>'
    with pytest.raises(RuntimeError, match="deliberate failure"):
        videostills.shoot(broken, (100, 100), tmp_path / "broken.png", expected_frames=1)


def test_portrait_drafts_keep_the_native_frame():
    import video

    assert video.draft_size([1080, 1920]) == [360, 640]
    assert video.draft_size([1280, 720]) == [640, 360]


def test_final_video_command_accepts_frame_authored_silent_scenes(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    import struct
    import wave

    import video

    audio = tmp_path / "mix.wav"
    with wave.open(str(audio), "wb") as wav:
        wav.setparams((1, 2, 300, 0, "NONE", "not compressed"))
        wav.writeframes(struct.pack("<1800h", *([1000] * 1800)))
    source = film()
    tl = videofilm.timeline(source)
    sheet_path = tmp_path / "acting.json"
    sheet_path.write_text(json.dumps(sheet(tl)))
    seen = []

    def render(scene_dir: Path, *_args: Any) -> dict[str, Any]:
        scene = json.loads((scene_dir / "shots.json").read_text())
        seen.append(scene)
        return {
            "engine": "test",
            "adapter": "test",
            "codec": "test",
            "hit": True,
            "seconds": 0,
            "key": "test",
            "file": str(scene_dir / "scene.mp4"),
        }

    monkeypatch.setattr(video, "render_scene", render)
    monkeypatch.setattr(video, "join_and_mux", lambda files, _mix, dest: dest.write_text(str(len(files))))
    dest = video.make(audio, source, sr=300, duration=6, out=tmp_path / "out", sheet_path=sheet_path)
    assert dest.read_text() == "3"
    assert [x["scene_t0"] for x in seen] == [0, 2, 4]
    assert [x["duration"] for x in seen] == [2, 2, 2]
    result = json.loads((tmp_path / "out/timeline.v2.json").read_text())
    assert [s["turns"] for s in result["scenes"]] == [[], [1], []]

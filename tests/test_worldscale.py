import json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import worldscale as ws

W = ws.load()


def test_hand_is_three_quarters_of_head_by_construction():
    assert W["hand"]["length_heads"] == 0.75 and W["hand"]["palm_length_heads"] == 0.4


def test_body_heights_in_heads():
    assert W["bodies"]["adult_m"]["heads"] * W["head_m"] == 1.75
    assert W["bodies"]["child"]["heads"] == 5.0


def test_layers_cover_cast_at_one_and_are_ordered():
    L = W["layers"]
    assert L["cast"] == 1.0
    assert list(L.values()) == sorted(L.values())


def test_prop_size_follows_layer_parallax():
    assert abs(ws.prop_px(1.0, 200, "fg", W) - 230.0) < 1e-6
    assert ws.prop_px(1.0, 200, "cast", W) == 200.0


def test_single_subject_zoom_cap_from_shot_table():
    assert round(ws.zoom_cap("close", 50, 720, W), 2) == 7.2


def test_audit_flags_a_table_that_is_too_low():
    s = {"floor_y": 575, "objects": [
        {"id": "x_fridge", "layer": "mid", "bbox": [0, 118, 100, 457]},
        {"id": "x_table", "layer": "mid_front", "bbox": [0, 446, 100, 129]}]}
    row = next(r for r in ws.audit(s, W) if r["kind"] == "table")
    assert not row["ok"]


def test_audit_measures_from_the_object_not_from_floor_y():
    """A table nearer the camera stands below floor_y; its own height is what counts."""
    s = {"floor_y": 575, "objects": [
        {"id": "x_fridge", "layer": "mid", "bbox": [0, 118, 100, 457]},
        {"id": "x_table", "layer": "mid_front", "bbox": [0, 446, 100, 198]}]}
    assert next(r for r in ws.audit(s, W) if r["kind"] == "table")["ok"]


def test_cli_audit_runs_on_a_real_set():
    r = subprocess.run([sys.executable, str(ROOT / "scripts/worldscale.py"), "audit", str(ROOT / "video/art/set_a.json")], capture_output=True, text=True)
    assert "px/m" in r.stdout


def test_table_drawn_as_top_plus_front_is_one_object():
    s = {"floor_y": 575, "m_px": 240, "objects": [
        {"id": "s_table_top", "layer": "mid_front", "bbox": [0, 436, 100, 42]},
        {"id": "s_table_front", "layer": "mid_front", "bbox": [0, 478, 100, 114]}]}
    rows = ws.audit(s, W)
    assert len(rows) == 1 and rows[0]["kind"] == "table" and round(rows[0]["metres"], 2) == 0.62 and not rows[0]["ok"]


def test_cast_estimate_uses_rig_height_slot_scale_and_body():
    s = {"slots": {"a": {"rig": "vadik@1.3.0", "scale": 0.6}}}
    est = ws.cast_estimates(s, W)
    assert est[0]["body"] == "adult_m" and 235 < est[0]["m_px"] < 245

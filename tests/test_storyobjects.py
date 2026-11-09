"""Continuity checks exercise state errors, not screenplay-writing preferences."""

import copy
import json
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import pytest

import scenario
import storyobjects


def fixture():
    appearance = {"description": "Small silver watch with a hinged lid and chain", "analogy": "A worn mechanical pocket watch"}
    return {
        "schema": "story-objects/1",
        "entities": {
            "room": {
                "kind": "place",
                "appearance": {"description": "Small timber-floored apartment room", "analogy": "An old Petersburg living room"},
            },
            "hall": {
                "kind": "place",
                "appearance": {"description": "Narrow shared apartment corridor", "analogy": "A communal entrance hallway"},
            },
            "anton": {
                "kind": "character",
                "appearance": {"description": "Slim man in a dark winter coat", "analogy": "The existing Anton cast design"},
                "slots": {
                    "right_hand": {"kind": "hand", "capacity": 1},
                    "coat_pocket": {"kind": "container", "capacity": 2, "conceals": True},
                },
            },
            "lena": {
                "kind": "character",
                "appearance": {"description": "Woman in an oversized wool coat", "analogy": "The existing Lena cast design"},
                "slots": {"right_hand": {"kind": "hand", "capacity": 1}},
            },
            "watch": {"kind": "prop", "appearance": appearance},
            "table": {
                "kind": "structure",
                "appearance": {"description": "Plain four-legged timber table", "analogy": "A modest kitchen table"},
                "surfaces": {"top": {}},
            },
        },
        "initial": {
            "room": {},
            "hall": {},
            "anton": {"location": {"relation": "at", "target": "room"}},
            "lena": {"location": {"relation": "at", "target": "room"}},
            "table": {"location": {"relation": "at", "target": "room"}},
            "watch": {
                "owner": "anton",
                "concealed": True,
                "condition": {"running": True},
                "location": {"relation": "in", "target": "anton", "slot": "coat_pocket"},
            },
        },
        "scenes": [
            {
                "id": "living_room",
                "location": "room",
                "present": ["anton", "lena"],
                "visible": ["anton", "table"],
                "beats": [
                    {
                        "id": "watch_reveal",
                        "prose": "Anton takes his pocket watch out and checks the time.",
                        "items": ["anton", "watch"],
                        "events": [
                            {
                                "op": "take",
                                "item": "watch",
                                "actor": "anton",
                                "from": {"relation": "in", "target": "anton", "slot": "coat_pocket"},
                                "hand": "right_hand",
                            },
                            {"op": "use", "item": "watch", "actor": "anton", "requires": {"running": True}},
                        ],
                        "show": ["watch"],
                    }
                ],
            }
        ],
    }


def run(doc: dict[str, Any]):
    return storyobjects.Continuity(doc, Path()).run()


def messages(report: dict[str, Any]):
    return " ".join(e["message"] for e in report["errors"])


def test_hidden_pocket_watch_is_declared_then_taken_and_used():
    report = run(fixture())
    assert report["ok"], report["errors"]
    assert report["final_state"]["watch"]["owner"] == "anton"
    assert report["final_state"]["watch"]["location"] == {"relation": "held_by", "target": "anton", "slot": "right_hand"}
    assert report["history"][0]["before"]["watch"]["concealed"] is True
    assert report["semantic_review"]["status"] == "required"


def test_use_before_take_fails():
    doc = fixture()
    doc["scenes"][0]["beats"][0]["events"].pop(0)
    assert "must hold" in messages(run(doc))


def test_reveal_does_not_teleport_out_of_opaque_pocket():
    doc = fixture()
    doc["scenes"][0]["beats"][0]["events"] = [{"op": "reveal", "item": "watch"}]
    assert "opaque pocket" in messages(run(doc))


def test_wrong_take_origin_fails_and_rolls_back():
    doc = fixture()
    doc["scenes"][0]["beats"][0]["events"][0]["from"] = {"relation": "on", "target": "table", "surface": "top"}
    report = run(doc)
    assert "origin disagrees" in messages(report)
    assert report["final_state"]["watch"]["location"]["relation"] == "in"


def test_two_objects_cannot_occupy_one_hand():
    doc = fixture()
    doc["entities"]["key"] = copy.deepcopy(doc["entities"]["watch"])
    doc["initial"]["key"] = {"location": {"relation": "held_by", "target": "anton", "slot": "right_hand"}}
    assert "over capacity" in messages(run(doc))


def test_give_changes_holder_without_changing_owner():
    doc = fixture()
    doc["scenes"][0]["beats"][0]["events"].append(
        {"op": "give", "item": "watch", "actor": "anton", "to_actor": "lena", "hand": "right_hand"}
    )
    report = run(doc)
    assert report["ok"], report["errors"]
    assert report["final_state"]["watch"]["location"]["target"] == "lena"
    assert report["final_state"]["watch"]["owner"] == "anton"


def test_put_requires_support_surface():
    doc = fixture()
    doc["scenes"][0]["beats"][0]["events"].append(
        {"op": "put", "item": "watch", "actor": "anton", "to": {"relation": "on", "target": "table", "surface": "invented"}}
    )
    assert "support surface" in messages(run(doc))


def test_wrong_actor_cannot_put_down_another_persons_item():
    doc = fixture()
    doc["scenes"][0]["beats"][0]["events"].append(
        {"op": "put", "item": "watch", "actor": "lena", "to": {"relation": "on", "target": "table", "surface": "top"}}
    )
    assert "does not hold" in messages(run(doc))


def test_mention_does_not_reveal_hidden_item():
    doc = fixture()
    doc["scenes"][0]["beats"][0]["events"] = [{"op": "mention", "item": "watch", "actor": "anton"}]
    doc["scenes"][0]["beats"][0]["show"] = []
    report = run(doc)
    assert report["ok"]
    assert report["final_state"]["watch"] == doc["initial"]["watch"]


def test_cut_does_not_teleport_character_or_watch():
    doc = fixture()
    doc["scenes"].append({"id": "hallway", "location": "hall", "present": ["anton"], "beats": []})
    assert "not physically in this scene" in messages(run(doc))


def test_explicit_offscreen_travel_carries_pocket_and_held_objects():
    doc = fixture()
    doc["scenes"].append(
        {
            "id": "hallway",
            "location": "hall",
            "present": ["anton"],
            "transition": [
                {
                    "op": "travel",
                    "item": "anton",
                    "from": {"relation": "at", "target": "room"},
                    "to": {"relation": "at", "target": "hall"},
                    "offscreen": True,
                }
            ],
            "visible": ["watch"],
            "beats": [],
        }
    )
    report = run(doc)
    assert report["ok"], report["errors"]


def test_bad_condition_cannot_be_used():
    doc = fixture()
    doc["initial"]["watch"]["condition"]["running"] = False
    assert "required condition" in messages(run(doc))


def test_undeclared_item_is_rejected():
    doc = fixture()
    doc["scenes"][0]["beats"][0]["events"][0]["item"] = "another_watch"
    assert not run(doc)["ok"]


def test_location_cycle_is_rejected():
    doc = fixture()
    doc["entities"]["table"]["slots"] = {"inside": {"kind": "container", "capacity": 2}}
    doc["initial"]["table"]["location"] = {"relation": "in", "target": "table", "slot": "inside"}
    assert "contain itself" in messages(run(doc))


def test_compact_reuse_loads_existing_design(tmp_path: Path):
    doc = fixture()
    doc["libraries"] = ["library.json"]
    doc["entities"]["watch"] = {"kind": "prop", "use": "watch_123"}
    (tmp_path / "library.json").write_text(
        json.dumps(
            {"assets": [{"id": "watch_123", "appearance": {"analogy": "A worn silver pocket watch"}, "dimensions_m": [0.05, 0.06, 0.01]}]}
        )
    )
    report = storyobjects.Continuity(doc, tmp_path).run()
    assert report["ok"], report["errors"]


def test_source_binding_and_scenario_lint_attachment(tmp_path: Path):
    doc = fixture()
    beat = doc["scenes"][0]["beats"][0]
    beat["source_excerpt"] = "Anton takes the watch from his pocket."
    sidecar = tmp_path / "objects.json"
    sidecar.write_text(json.dumps(doc))
    source = tmp_path / "episode.md"
    source.write_text(
        "<!-- objects: objects.json -->\n<!-- lint: jingle -->\n"
        "<!-- object-beat: watch_reveal -->\nAnton takes the watch from his pocket.\n"
        "- narrator: The ticking stops.\n"
    )
    assert storyobjects.attached(source) == []
    assert not [i for i in scenario.lint(scenario.load(source)) if i[0] == "error"]
    source.write_text(source.read_text().replace("Anton takes the watch from his pocket.", "Anton leaves without it."))
    assert "stale" in str(storyobjects.attached(source))
    assert any("object continuity" in i[2] for i in scenario.lint(scenario.load(source)))


def test_duplicate_source_cues_fail():
    doc = fixture()
    beat = doc["scenes"][0]["beats"][0]
    beat["source_excerpt"] = "watch"
    report = storyobjects.Continuity(doc, Path(), "[[object-beat: watch_reveal]]watch\n[[object-beat: watch_reveal]]watch").run()
    assert "duplicate object-beat" in messages(report)


def test_invalid_source_attachment_fails_closed(tmp_path: Path):
    path = tmp_path / "script.md"
    path.write_text("<!-- objects: missing.json -->")
    assert storyobjects.attached(path)[0][0] == "error"


def test_duplicate_entity_keys_are_not_silently_overwritten(tmp_path: Path):
    path = tmp_path / "duplicate.json"
    path.write_text('{"entities":{"watch":{},"watch":{}}}')
    with pytest.raises(ValueError, match="duplicate mapping key"):
        storyobjects.read(path)


def test_yaml_on_relation_is_not_boolean(tmp_path: Path):
    path = tmp_path / "relations.yaml"
    path.write_text("relation: on\n")
    assert storyobjects.read(path)["relation"] == "on"


def test_film_requires_complete_ordered_beat_bindings(tmp_path: Path):
    import videofilm

    doc = fixture()
    film = {
        "schema": "film-timeline/1",
        "fps": 30,
        "frames": 90,
        "object_story": doc,
        "scenes": [
            {
                "title": "Room",
                "f0": 0,
                "f1": 90,
                "events": [
                    {"id": "reach", "kind": "action", "frame": 0, "frames": 30, "action": "Take the watch", "object_beat": "wrong_id"}
                ],
            }
        ],
    }
    with pytest.raises(ValueError, match="object_beat bindings"):
        videofilm.timeline(film)
    film["scenes"][0]["events"][0]["object_beat"] = "watch_reveal"
    report = videofilm.timeline(film)["object_continuity"]
    assert report["ok"] and report["bindings"][0]["start"] == 0
    (tmp_path / "objects.json").write_text(json.dumps(doc))
    film["object_story"] = "objects.json"
    with pytest.raises(ValueError, match="source_dir"):
        videofilm.timeline(film)
    assert videofilm.timeline(film, source_dir=tmp_path)["object_continuity"]["ok"]


def test_transition_source_is_reviewable_and_bound():
    doc = fixture()
    doc["scenes"][0]["beats"][0]["source_excerpt"] = "Anton takes the watch."
    doc["scenes"].append(
        {
            "id": "hall",
            "location": "hall",
            "present": ["anton"],
            "visible": ["watch"],
            "transition_beat": {
                "id": "hall_cut",
                "prose": "Anton walks into the hall carrying the watch.",
                "source_excerpt": "Anton enters the hall.",
                "items": ["anton", "watch"],
            },
            "transition": [
                {
                    "op": "travel",
                    "item": "anton",
                    "from": {"relation": "at", "target": "room"},
                    "to": {"relation": "at", "target": "hall"},
                    "offscreen": True,
                }
            ],
            "beats": [],
        }
    )
    source = "[[object-beat: watch_reveal]]Anton takes the watch.\n[[object-beat: hall_cut]]Anton enters the hall."
    report = storyobjects.Continuity(doc, Path(), source).run()
    assert report["ok"], report["errors"]
    assert report["semantic_review"]["beats"][1]["kind"] == "transition"
    changed = source.replace("Anton enters the hall.", "Lena stays in the room.")
    assert "transition source_excerpt" in messages(storyobjects.Continuity(doc, Path(), changed).run())


def test_scene_can_cover_a_house_containing_a_room():
    doc = fixture()
    doc["entities"]["house"] = {
        "kind": "place",
        "appearance": {"description": "A house containing the apartment room", "analogy": "An old residential house"},
    }
    doc["initial"]["house"] = {}
    doc["initial"]["room"]["location"] = {"relation": "at", "target": "house"}
    doc["scenes"][0]["location"] = "house"
    report = run(doc)
    assert report["ok"], report["errors"]


def test_place_parent_cycles_are_also_rejected():
    doc = fixture()
    doc["initial"]["room"]["location"] = {"relation": "at", "target": "hall"}
    doc["initial"]["hall"]["location"] = {"relation": "at", "target": "room"}
    assert "location cycle" in messages(run(doc))


def sightline_fixture(*, opened: bool = True):
    doc = fixture()
    doc["entities"]["window"] = {
        "kind": "structure",
        "appearance": {"description": "Exterior wall aperture", "analogy": "A window or impossible doorway"},
    }
    doc["initial"]["window"] = {"location": {"relation": "at", "target": "room"}, "condition": {"open": opened}}
    doc["initial"]["table"]["location"] = {"relation": "at", "target": "hall"}
    scene = doc["scenes"][0]
    scene["visible"] = ["anton", "window"]
    scene["sightlines"] = [{"place": "hall", "via": "window", "kind": "portal", "requires": {"open": True}}]
    scene["beats"] = [
        {
            "id": "look",
            "prose": "See the distant table through the aperture.",
            "items": ["table"],
            "events": [{"op": "show", "item": "table"}],
            "show": ["table"],
        }
    ]
    return doc


def test_open_sightline_allows_remote_visibility_without_relocation():
    doc = sightline_fixture()
    result = storyobjects.Continuity(doc, Path()).run()
    assert result["ok"], result["errors"]
    assert result["final_state"]["table"]["location"]["target"] == "hall"
    assert result["semantic_review"]["beats"][0]["sightlines"][0]["kind"] == "portal"


def test_closed_sightline_blocks_remote_visibility():
    result = storyobjects.Continuity(sightline_fixture(opened=False), Path()).run()
    assert not result["ok"]
    assert any("sightline" in error["message"] for error in result["errors"])


def test_open_sightline_does_not_allow_taking_remote_objects():
    doc = sightline_fixture()
    doc["scenes"][0]["beats"][0]["events"] = [
        {"op": "take", "item": "table", "actor": "anton", "from": {"relation": "at", "target": "hall"}, "hand": "right_hand"}
    ]
    result = storyobjects.Continuity(doc, Path()).run()
    assert not result["ok"]
    assert any("not physically" in error["message"] for error in result["errors"])


def test_sightline_aperture_must_be_physically_local():
    doc = sightline_fixture()
    doc["initial"]["window"]["location"]["target"] = "hall"
    assert not storyobjects.Continuity(doc, Path()).run()["ok"]

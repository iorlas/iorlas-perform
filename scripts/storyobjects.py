"""Physical entity continuity for scenario and film source files.

JSON is dependency-free; YAML uses PyYAML when available. This module validates
declared actions, not the meaning of arbitrary prose. The review packet keeps
source excerpts, declarations and state diffs together for semantic LLM review.
"""

import argparse
import copy
import json
import re
from pathlib import Path
from typing import Any

SCHEMA = "story-objects/1"
ATTACHMENT = re.compile(r"(?:<!--\s*objects:\s*(.*?)\s*-->|\[\[\s*objects:\s*(.*?)\s*\]\])")
CUE = re.compile(r"(?:<!--\s*object-beat:\s*([\w-]+)\s*-->|\[\[\s*object-beat:\s*([\w-]+)\s*\]\])")


def unique_mapping(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    result = {}
    for key, value in pairs:
        if key in result:
            message = f"duplicate mapping key {key}"
            raise ValueError(message)
        result[key] = value
    return result


def read(path: Path) -> dict[str, Any]:
    text = path.read_text()
    if path.suffix.lower() == ".json":
        value = json.loads(text, object_pairs_hook=unique_mapping)
    else:
        import yaml

        class Loader(yaml.SafeLoader):
            yaml_implicit_resolvers = copy.deepcopy(yaml.SafeLoader.yaml_implicit_resolvers)

        for key, rules in Loader.yaml_implicit_resolvers.items():
            Loader.yaml_implicit_resolvers[key] = [(tag, pattern) for tag, pattern in rules if tag != "tag:yaml.org,2002:bool"]
        Loader.add_implicit_resolver("tag:yaml.org,2002:bool", re.compile(r"^(?:true|false|True|False)$"), list("tTfF"))

        def construct_mapping(loader: Any, node: Any) -> dict[str, Any]:
            loader.flatten_mapping(node)
            return unique_mapping([(loader.construct_object(key), loader.construct_object(value)) for key, value in node.value])

        Loader.add_constructor("tag:yaml.org,2002:map", construct_mapping)
        value = yaml.load(text, Loader=Loader)  # noqa: S506 - SafeLoader subclass, only mapping/boolean resolution differs
    if not isinstance(value, dict):
        message = "expected an object document"
        raise TypeError(message)
    return value


class Continuity:
    def __init__(self, document: dict[str, Any], root: Path, source: str | None = None) -> None:
        self.document = document
        self.root = root
        self.source = source
        self.entities: dict[str, Any] = copy.deepcopy(document.get("entities", {}))
        self.state: dict[str, Any] = copy.deepcopy(document.get("initial", {}))
        self.errors: list[dict[str, str]] = []
        self.warnings: list[dict[str, str]] = []
        self.history: list[dict[str, Any]] = []
        self.review: list[dict[str, Any]] = []
        self.frame: set[str] = set()
        self.present: set[str] = set()
        self.location = ""

    def fail(self, path: str, message: str) -> None:
        self.errors.append({"path": path, "message": message})

    def require(self, condition: bool, message: str) -> None:  # noqa: FBT001 - assertion-style validator helper
        if not condition:
            raise ValueError(message)

    def ancestry(self, identity: str) -> list[str]:
        chain = []
        while True:
            self.require(identity in self.entities, f"unknown entity {identity}")
            self.require(identity not in chain, f"location cycle through {identity}")
            chain.append(identity)
            location = self.state.get(identity, {}).get("location")
            if not location:
                return chain
            identity = location["target"]

    def root_place(self, identity: str) -> str:
        places = [item for item in self.ancestry(identity) if self.entities[item]["kind"] == "place"]
        self.require(bool(places), f"{identity}: no containing place")
        return places[0]

    def hidden(self, identity: str, visited: set[str] | None = None) -> bool:
        visited = set() if visited is None else visited
        self.require(identity not in visited, "concealment/location cycle")
        visited.add(identity)
        state = self.state.get(identity, {})
        if state.get("concealed", False):
            return True
        location = state.get("location")
        if not location:
            return False
        parent = location["target"]
        slot = self.entities[parent].get("slots", {}).get(location.get("slot"), {})
        if location["relation"] == "in" and slot.get("conceals", False):
            return True
        return self.hidden(parent, visited)

    def check_location(self, identity: str, location: dict[str, Any]) -> None:
        self.require(isinstance(location, dict), f"{identity}: location must be a relation record")
        relation, target = location.get("relation"), location.get("target")
        self.require(target in self.entities, f"{identity}: unknown location target {target}")
        self.require(target != identity, f"{identity}: cannot contain itself")
        parent = self.entities[target]
        if relation == "at":
            self.require(parent["kind"] == "place", "at requires a place")
        elif relation == "held_by":
            slot = parent.get("slots", {}).get(location.get("slot"), {})
            self.require(parent["kind"] == "character" and slot.get("kind") == "hand", "held_by requires a declared character hand slot")
        elif relation == "on":
            self.require(location.get("surface") in parent.get("surfaces", {}), "on requires a declared support surface")
        elif relation == "in":
            self.require(location.get("slot") in parent.get("slots", {}), "in requires a declared container slot")
            self.require(parent["slots"][location["slot"]].get("kind") == "container", "in target slot must be a container")
        else:
            message = f"unsupported location relation {relation}"
            raise ValueError(message)

    def check_state(self) -> None:
        occupied: dict[tuple[str, str], list[str]] = {}
        for identity, state in self.state.items():
            self.require(identity in self.entities, f"state for undeclared entity {identity}")
            if not state.get("exists", True):
                continue
            owner = state.get("owner")
            self.require(
                owner is None or (owner in self.entities and self.entities[owner]["kind"] == "character"), f"{identity}: unknown owner"
            )
            self.require(isinstance(state.get("concealed", False), bool), f"{identity}: concealed must be boolean")
            if "location" not in state:
                self.require(self.entities[identity]["kind"] == "place", f"{identity}: missing location")
                continue
            location = state["location"]
            self.check_location(identity, location)
            self.require(self.state.get(location["target"], {}).get("exists", True), f"{identity}: parent no longer exists")
            self.root_place(identity)
            if location["relation"] in {"in", "held_by"}:
                occupied.setdefault((location["target"], location["slot"]), []).append(identity)
        for (parent, slot), identities in occupied.items():
            capacity = self.entities[parent]["slots"][slot].get("capacity", 1)
            self.require(len(identities) <= capacity, f"slot {parent}.{slot} over capacity: {identities}")

    def declarations(self) -> None:
        self.require(self.document.get("schema") == SCHEMA, f"expected {SCHEMA}")
        self.require(isinstance(self.entities, dict) and bool(self.entities), "entities must be a nonempty ID mapping")
        self.require(isinstance(self.state, dict), "initial states must be an ID mapping")
        self.require(isinstance(self.document.get("scenes"), list), "scenes must be an ordered list")
        library: dict[str, Any] = {}
        for relative in self.document.get("libraries", []):
            data = read(self.root / relative)
            for baseline in data.get("assets", []):
                self.require(baseline["id"] not in library, f"duplicate baseline {baseline['id']}")
                library[baseline["id"]] = baseline
        for identity, entity in self.entities.items():
            self.require(re.fullmatch(r"[a-z][\w-]*", identity) is not None, f"invalid entity ID {identity}")
            self.require(entity.get("kind") in {"place", "character", "prop", "structure", "container"}, f"{identity}: unknown kind")
            if "use" in entity:
                self.require(entity["use"] in library, f"{identity}: unknown baseline {entity['use']}")
                baseline = library[entity["use"]]
                entity["appearance"] = copy.deepcopy(baseline.get("appearance", {}))
                entity["dimensions_m"] = baseline.get("dimensions_m")
                entity.setdefault("surfaces", copy.deepcopy(baseline.get("surfaces", {})))
                entity["provenance"] = baseline.get("provenance", {})
            appearance = entity.get("appearance", {})
            self.require(
                bool(appearance.get("analogy"))
                and bool(appearance.get("description") or appearance.get("silhouette") or entity.get("use")),
                f"{identity}: describe appearance and a concrete visual analogy, or use an existing baseline",
            )
            self.require(identity in self.state, f"{identity}: missing initial state, including hidden/offscreen objects")
            self.require(isinstance(self.state[identity], dict), f"{identity}: initial state must be a record")
            for slot in entity.get("slots", {}).values():
                self.require(
                    isinstance(slot.get("capacity", 1), int) and slot.get("capacity", 1) > 0,
                    f"{identity}: slot capacity must be a positive integer",
                )
        self.check_state()

    def here(self, identity: str) -> None:
        self.require(self.state[identity].get("exists", True), f"{identity}: no longer exists")
        self.require(self.location in self.ancestry(identity), f"{identity}: not physically in this scene")

    def in_sight(self, identity: str) -> None:
        self.require(self.state[identity].get("exists", True), f"{identity}: no longer exists")
        ancestry = self.ancestry(identity)
        visible_here = self.location in ancestry
        for line in self.sightlines:
            via = line["via"]
            gate_open = all(self.state[via].get("condition", {}).get(k) == v for k, v in line.get("requires", {}).items())
            if line["place"] in ancestry and via in self.frame and not self.hidden(via) and gate_open:
                visible_here = True
        self.require(visible_here, f"{identity}: no open sightline from this scene")

    def visible(self, identity: str) -> None:
        self.in_sight(identity)
        self.require(not self.hidden(identity), f"{identity}: concealed by its state or container")
        self.require(identity in self.frame, f"{identity}: not established as visible in this beat")

    def event(self, event: dict[str, Any]) -> None:
        op, item = event.get("op"), event.get("item")
        self.require(item in self.entities, f"unknown item {item}")
        state = self.state[item]
        self.require(state.get("exists", True), f"{item}: no longer exists")
        actor = event.get("actor")
        if actor is not None:
            self.require(actor in self.present, f"actor {actor} is not present")
            self.here(actor)
        for key, expected in event.get("requires", {}).items():
            self.require(state.get("condition", {}).get(key) == expected, f"{item}: required condition {key}={expected!r} is false")
        if op == "mention":
            return
        if op == "travel":
            self.require(self.entities[item]["kind"] == "character", "travel moves a character, carrying their contained/held items")
            self.require(state["location"] == event.get("from"), "travel origin disagrees with prior state")
            self.check_location(item, event["to"])
            self.require(event["to"]["relation"] == "at", "travel destination must be a place")
            self.require(event.get("offscreen") is True, "travel needs an explicit offscreen transition")
            state["location"] = copy.deepcopy(event["to"])
            return
        if op in {"reveal", "show", "conceal"}:
            self.in_sight(item)
        else:
            self.here(item)
        if op == "take":
            self.require(actor is not None, "take requires an actor")
            self.require(state["location"] == event.get("from"), "take origin disagrees with prior state")
            self.require(state["location"]["relation"] in {"in", "on", "at"}, "take cannot bypass another character's hand; use give")
            state["location"] = {"relation": "held_by", "target": actor, "slot": event["hand"]}
            self.check_location(item, state["location"])
            state["concealed"] = False
            if not event.get("offscreen", False):
                self.frame.add(item)
            else:
                self.frame.discard(item)
        elif op in {"put", "give"}:
            self.require(
                actor is not None and state["location"].get("relation") == "held_by" and state["location"].get("target") == actor,
                f"{actor} does not hold {item}",
            )
            if op == "give":
                receiver = event["to_actor"]
                self.require(receiver in self.present, "receiver is not present")
                destination = {"relation": "held_by", "target": receiver, "slot": event["hand"]}
            else:
                destination = event["to"]
                self.require(destination["relation"] != "held_by", "use give for a hand-to-hand transfer")
            self.check_location(item, destination)
            self.here(destination["target"])
            if destination["relation"] == "in":
                self.require(isinstance(event.get("concealed"), bool), "put into a container must state concealed true/false")
            state["location"] = copy.deepcopy(destination)
            state["concealed"] = event.get("concealed", False)
            if "new_owner" in event:
                state["owner"] = event["new_owner"]
            if self.hidden(item) or event.get("offscreen", False):
                self.frame.discard(item)
            else:
                self.frame.add(item)
        elif op == "reveal":
            state["concealed"] = False
            self.require(not self.hidden(item), "reveal does not move an object out of an opaque pocket; take it first")
            self.frame.add(item)
        elif op == "conceal":
            state["concealed"] = True
            self.frame.discard(item)
        elif op == "show":
            self.require(not self.hidden(item), f"{item}: cannot show a concealed object")
            self.frame.add(item)
        elif op == "use":
            self.require(actor is not None, "use requires an actor")
            interaction = event.get("interaction", "held")
            self.require(interaction in {"held", "in_place"}, "unknown use interaction")
            if interaction == "held":
                self.require(
                    state["location"].get("relation") == "held_by" and state["location"].get("target") == actor,
                    f"{actor} must hold {item} before using it",
                )
            if not event.get("offscreen", False):
                self.visible(item)
            for key, value in event.get("effects", {}).items():
                self.require(key in state.get("condition", {}), f"{item}: undeclared condition {key}")
                state["condition"][key] = value
        elif op == "destroy":
            self.visible(item)
            state["exists"] = False
            self.frame.discard(item)
        else:
            message = f"unsupported object event {op}"
            raise ValueError(message)
        self.check_state()

    def run(self) -> dict[str, Any]:
        try:
            self.declarations()
        except (ValueError, KeyError, TypeError) as error:
            self.fail("declarations", str(error))
            return self.result()
        markers = list(CUE.finditer(self.source or ""))
        source_parts: dict[str, str] = {}
        marker_order = []
        for index, marker in enumerate(markers):
            identity = marker[1] or marker[2]
            if identity in source_parts:
                self.fail("source", f"duplicate object-beat marker {identity}")
            source_parts[identity] = (self.source or "")[
                marker.end() : markers[index + 1].start() if index + 1 < len(markers) else len(self.source or "")
            ].strip()
            marker_order.append(identity)
        seen_beats = []
        seen_scenes = set()
        for scene in self.document.get("scenes", []):
            scene_id = scene.get("id", "")
            if not scene_id or scene_id in seen_scenes:
                self.fail("scenes", f"missing/duplicate scene ID {scene_id}")
            seen_scenes.add(scene_id)
            self.location = scene.get("location", "")
            self.sightlines = scene.get("sightlines", [])
            self.present = set(scene.get("present", []))
            self.frame = set(scene.get("visible", []))
            transition_before = len(self.history)
            try:
                self.require(isinstance(self.sightlines, list), "sightlines must be a list")
                for line in self.sightlines:
                    self.require(isinstance(line, dict) and set(line) <= {"place", "via", "kind", "requires"}, "invalid sightline fields")
                    self.require(self.entities.get(line.get("place"), {}).get("kind") == "place", "sightline destination must be a place")
                    self.require(line.get("via") in self.entities, "sightline needs an existing aperture entity")
                    self.here(line["via"])
                    self.require(line.get("kind") in {"window", "portal"}, "sightline kind must be window or portal")
                    self.require(isinstance(line.get("requires", {}), dict), "sightline requires must be a condition mapping")
                self.require(
                    self.location in self.entities and self.entities[self.location]["kind"] == "place",
                    "scene location must be a declared place",
                )
                # Travel happens at explicit cut/transition beats, before presence checks.
                for transition in scene.get("transition", []):
                    self.require(transition.get("op") == "travel", "scene transition only supports explicit travel")
                    before = copy.deepcopy(self.state)
                    self.event(transition)
                    self.history.append(
                        {"scene": scene_id, "beat": "transition", "event": transition, "before": before, "after": copy.deepcopy(self.state)}
                    )
                for actor in self.present:
                    self.require(
                        actor in self.entities and self.entities[actor]["kind"] == "character", "present lists characters, not props"
                    )
                    self.here(actor)
                for identity in self.frame:
                    self.visible(identity)
            except (ValueError, KeyError, TypeError) as error:
                self.fail(scene_id, str(error))
            if scene.get("transition"):
                segment = scene.get("transition_beat", {})
                transition_id = segment.get("id")
                if self.source is not None and not transition_id:
                    self.fail(scene_id, "source-bound transitions need a transition_beat with id, prose, items and source_excerpt")
                if transition_id:
                    if transition_id in seen_beats:
                        self.fail(scene_id, "duplicate transition beat ID")
                    seen_beats.append(transition_id)
                    if not segment.get("prose"):
                        self.fail(scene_id, "transition needs observable prose/reason")
                    if self.source is not None and (
                        not segment.get("source_excerpt") or segment["source_excerpt"] not in source_parts.get(transition_id, "")
                    ):
                        self.fail(scene_id, "transition source_excerpt missing or stale")
                    for change in self.history[transition_before:]:
                        if change["event"]["item"] not in segment.get("items", []):
                            self.fail(scene_id, "transition event item not listed in transition_beat.items")
                    self.review.append(
                        {
                            "scene": scene_id,
                            "sightlines": copy.deepcopy(self.sightlines),
                            "beat": transition_id,
                            "kind": "transition",
                            "prose": segment.get("prose"),
                            "source_segment": source_parts.get(transition_id),
                            "items": {identity: self.entities.get(identity) for identity in segment.get("items", [])},
                            "events": scene["transition"],
                            "state_changes": self.history[transition_before:],
                        }
                    )
            for beat in scene.get("beats", []):
                beat_id = beat.get("id", "")
                path = scene_id + "/" + beat_id
                if not beat_id or beat_id in seen_beats:
                    self.fail(path, "missing or duplicate globally unique beat ID")
                seen_beats.append(beat_id)
                if not beat.get("prose"):
                    self.fail(path, "beat needs an observable action/description for semantic review")
                if self.source is not None and beat_id not in source_parts:
                    self.fail(path, "missing matching object-beat cue in source")
                excerpt = beat.get("source_excerpt")
                if self.source is not None and (not excerpt or excerpt not in source_parts.get(beat_id, "")):
                    self.fail(path, "source_excerpt missing or stale within this beat's source segment")
                for identity in beat.get("items", []):
                    if identity not in self.entities:
                        self.fail(path, f"undeclared beat item {identity}")
                beat_history = []
                for event in beat.get("events", []):
                    before = copy.deepcopy(self.state)
                    frame_before = self.frame.copy()
                    try:
                        self.require(event.get("item") in beat.get("items", []), "event item must appear in beat.items")
                        self.event(event)
                        change = {
                            "scene": scene_id,
                            "sightlines": copy.deepcopy(self.sightlines),
                            "beat": beat_id,
                            "event": event,
                            "before": before,
                            "after": copy.deepcopy(self.state),
                            "visible": sorted(self.frame),
                        }
                        self.history.append(change)
                        beat_history.append(change)
                    except (ValueError, KeyError, TypeError) as error:
                        self.state = before
                        self.frame = frame_before
                        self.fail(path, str(error))
                for identity in beat.get("show", []):
                    try:
                        self.visible(identity)
                    except (ValueError, KeyError, TypeError) as error:
                        self.fail(path, str(error))
                self.review.append(
                    {
                        "scene": scene_id,
                        "sightlines": copy.deepcopy(self.sightlines),
                        "beat": beat_id,
                        "prose": beat.get("prose"),
                        "source_segment": source_parts.get(beat_id),
                        "items": {identity: self.entities.get(identity) for identity in beat.get("items", [])},
                        "events": beat.get("events", []),
                        "state_changes": beat_history,
                    }
                )
        if self.source is not None and marker_order != seen_beats:
            self.fail("source", "object-beat cue order/coverage differs from the sidecar")
        if not self.document.get("scenes"):
            self.fail("scenes", "at least one scene is required")
        if self.source is None:
            self.warnings.append({"path": "source", "message": "No screenplay/source binding; declared continuity only was checked"})
        return self.result()

    def result(self) -> dict[str, Any]:
        return {
            "schema": "story-objects-report/1",
            "ok": not self.errors,
            "errors": self.errors,
            "warnings": self.warnings,
            "final_state": self.state,
            "history": self.history,
            "semantic_review": {
                "status": "required",
                "instructions": (
                    "Compare each source segment with its declared entities and events. Find undeclared physical nouns, "
                    "ambiguous pronouns, prose/action mismatches, impossible reach/support, dropped possessions across cuts, "
                    "and mistaken claims of ownership. A deterministic pass does not establish semantic or artistic correctness."
                ),
                "beats": self.review,
            },
        }


def validate(path: str | Path, source: str | None = None) -> dict[str, Any]:
    path = Path(path)
    document = read(path)
    if source is None and document.get("script"):
        source = (path.parent / document["script"]).read_text()
    return Continuity(document, path.parent, source).run()


def attached(path: str | Path) -> list[tuple[str, int, str]]:
    path = Path(path)
    source = path.read_text()
    links = list(ATTACHMENT.finditer(source))
    if not links:
        return []
    if len(links) != 1:
        return [("error", 1, "exactly one objects sidecar attachment is allowed")]
    match = links[0]
    line = source.count("\n", 0, match.start()) + 1
    try:
        report = validate(path.parent / (match[1] or match[2]), source)
    except (OSError, ValueError, KeyError, ImportError, TypeError) as error:
        return [("error", line, "object continuity: " + str(error))]
    return [("error", line, "object continuity " + error["path"] + ": " + error["message"]) for error in report["errors"]]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    report = validate(args.source)
    text = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    if args.output:
        args.output.write_text(text)
    else:
        print(text, end="")
    raise SystemExit(0 if report["ok"] else 1)


if __name__ == "__main__":
    main()

"""Subtitles from the script and a timeline: chunks of a turn timed inside the turn, in the engine's `captions` shape.

[{t0, t1, words: [{w, t0, t1}]}] in scene-relative seconds (core.js draws them, the active word in the accent colour).
Rules (research/shorts_hooks.md): a chunk fits one line of `max_chars`; never end a line on a short word (в, на, и, не, к, с ...);
break after punctuation when possible; a chunk is held for at least MIN_HOLD seconds so it can be read. Timing is proportional to
characters inside the turn's [start, end]: exact for an estimated timeline, within ~100 ms of the audio for a real one until word
timestamps (whisper) replace it.
"""

import re
from typing import Any

import scenario

MIN_HOLD = 0.6
SHORT = re.compile(r"^(в|во|на|и|а|но|не|ни|к|ко|с|со|о|об|у|за|из|от|по|до|же|ли|бы|то|что|для|без|над|при|про|a|an|the|of|to|in)$", re.IGNORECASE)  # prepositions, conjunctions, particles: never end a line
BREAK_AFTER = re.compile(r"[,.;:!?…—–-]$")


def chunks(text: str, max_chars: int) -> list[list[str]]:
    """Words of a turn grouped into lines of at most `max_chars` characters, breaking after punctuation when it is close enough."""
    words = scenario.spoken(text).split()
    # Pack short words with their following word before measuring the line.
    # Otherwise an already-full line ending in "не" can grow by an entire word.
    units: list[list[str]] = []
    pending: list[str] = []
    for w in words:
        pending.append(w)
        if not SHORT.match(re.sub(r"\W", "", w)):
            units.append(pending)
            pending = []
    if pending:
        if units:
            units[-1].extend(pending)
        else:
            units.append(pending)
    out: list[list[str]] = []
    cur: list[str] = []
    for unit in units:
        if cur and len(" ".join([*cur, *unit])) > max_chars:
            out.append(cur)
            cur = []
        cur.extend(unit)
        if BREAK_AFTER.search(unit[-1]) and len(" ".join(cur)) >= max_chars * 0.55:
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


def captions(entries: list[dict[str, Any]], turns: list[dict[str, Any]], t0: float, max_chars: int) -> list[dict[str, Any]]:
    """Caption chunks for the given turns (timeline entries), times relative to the scene start `t0`."""
    out: list[dict[str, Any]] = []
    for e in turns:
        if e.get("voice") == "narrator" and not e.get("text"):
            continue
        lines = chunks(e["text"], max_chars)
        aligned=e.get("words") or []
        count=sum(len(c) for c in lines)
        if len(aligned)==count and all(isinstance(w.get("start"),(int,float)) and isinstance(w.get("end"),(int,float)) and e["start"]<=w["start"]<=w["end"]<=e["end"] for w in aligned) and all(a["end"]<=b["start"]+.04 for a,b in zip(aligned,aligned[1:])):
            pos=0
            for line in lines:
                timing=aligned[pos:pos+len(line)];pos+=len(line)
                out.append({"t0":round(timing[0]["start"]-t0,3),"t1":round(min(aligned[pos]["start"] if pos<len(aligned) else e["end"], max(timing[-1]["end"],timing[0]["start"]+MIN_HOLD))-t0,3),"voice":e["voice"],
                            "words":[{"w":word,"t0":round(stamp["start"]-t0,3),"t1":round(stamp["end"]-t0,3)} for word,stamp in zip(line,timing,strict=True)]})
            continue
        total = sum(len(" ".join(c)) for c in lines) or 1
        t = e["start"]
        span = e["end"] - e["start"]
        for c in lines:
            share = len(" ".join(c)) / total * span
            end = min(e["end"], t + max(share, MIN_HOLD)) if t + max(share, MIN_HOLD) <= e["end"] + 0.4 else e["end"]
            wt, ws = t, []
            wtotal = sum(len(w) + 1 for w in c)
            for w in c:
                dw = (end - t) * (len(w) + 1) / wtotal
                ws.append({"w": w, "t0": round(wt - t0, 3), "t1": round(wt + dw - t0, 3)})
                wt += dw
            out.append({"t0": round(t - t0, 3), "t1": round(end - t0, 3), "voice": e["voice"], "words": ws})
            t = end
    return out

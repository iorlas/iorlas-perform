"""Render raw takes on a voicebox server (https://github.com/yoselabs/voicebox) instead of loading the model here.

The server returns what the model said, retries included (a clean start, the words heard right). Trim, tempo, the phone band and gain
stay in scene.py, so a changed tempo or gain reuses the raw takes.
"""

from __future__ import annotations

import hashlib
import json
import os
from pathlib import Path
from typing import TYPE_CHECKING, Any, Callable

if TYPE_CHECKING:
    from voicebox.client import Client

URL_ENV, TOKEN_ENV = "VOICEBOX", "VOICEBOX_TOKEN"
VERSION = "1"  # bump when the server's takes change meaning


def client(url: str | None) -> Client:
    from voicebox.client import Client  # noqa: PLC0415  # only a --remote render needs it

    url = url or os.environ.get(URL_ENV)
    token = os.environ.get(TOKEN_ENV)
    if not url or not token:
        msg = f"--remote needs a server: pass its URL (or set {URL_ENV}) and set {TOKEN_ENV}"
        raise SystemExit(msg)
    return Client(url, token)


def raw_key(voice: str, ref_hash: str, text: str, *, check_speech: bool, free_seed: bool) -> str:
    """What a raw take depends on: the line, the voice's reference and the two render settings."""
    parts = [VERSION, voice, ref_hash, text, check_speech, free_seed]
    return hashlib.sha256(json.dumps(parts, ensure_ascii=False).encode()).hexdigest()[:24]


def fetch(
    wanted: dict[str, tuple[str, str]],
    voices: dict[str, Path],
    raw: Path,
    server: Client,
    *,
    check_speech: bool,
    free_seed: bool,
    on_event: Callable[[dict[str, Any]], None],
) -> None:
    """Render every `{key: (voice, text)}` whose raw take is not in `raw` yet, in one job, and save it as `raw/<key>.wav`."""
    raw.mkdir(parents=True, exist_ok=True)
    todo = {k: vt for k, vt in wanted.items() if not (raw / f"{k}.wav").exists()}
    if not todo:
        return
    from voicebox.client import Voice  # noqa: PLC0415

    used = {voice for voice, _ in todo.values()}
    refs = {v: Voice(voices[v], voices[v].with_suffix(".txt").read_text().strip()) for v in sorted(used)}
    turns = [{"id": key, "voice": voice, "text": text} for key, (voice, text) in todo.items()]
    settings = {"check_speech": check_speech, "free_seed": free_seed}
    for key, path in server.render(turns, refs, raw / ".incoming", settings, on_event=on_event).items():
        path.replace(raw / f"{key}.wav")

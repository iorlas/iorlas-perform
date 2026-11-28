"""voicebox: the LAN render server (voicebox/server.py), driven over real HTTP with a fake `uv`.

Run: uv run --with pytest pytest tests/test_voicebox.py
"""

import importlib.util
import io
import json
import os
import stat
import tarfile
import threading
import time
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

import pytest

SERVER = Path(__file__).resolve().parents[1] / "voicebox" / "server.py"
TOKEN = "t0ken"
FAKE_UV = """#!/bin/sh
# stands in for `uv run plugin/scripts/scene.py episode.md episode.wav --clips clips ...`
[ "$FAKE_UV_MODE" = fail ] && { echo "boom" >&2; exit 3; }
mkdir -p clips && echo wav > episode.wav && echo wav > clips/01.wav
"""


def job_tar(args: list[str] | None = None) -> bytes:
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as t:
        for name, data in {"episode.md": b"# ep", "args.json": json.dumps(args or []).encode()}.items():
            info = tarfile.TarInfo(name)
            info.size = len(data)
            t.addfile(info, io.BytesIO(data))
    return buf.getvalue()


def call(base: str, path: str, token: str | None = TOKEN, body: bytes | None = None) -> tuple[int, bytes]:
    req = urllib.request.Request(base + path, data=body, headers={"X-Token": token} if token else {})
    try:
        with urllib.request.urlopen(req) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()


@pytest.fixture
def box(tmp_path, monkeypatch):
    home = tmp_path / "voicebox"
    home.mkdir()
    (home / "token").write_text(TOKEN + "\n")
    bin_ = tmp_path / "bin"
    bin_.mkdir()
    uv = bin_ / "uv"
    uv.write_text(FAKE_UV)
    uv.chmod(uv.stat().st_mode | stat.S_IEXEC)
    monkeypatch.setenv("VOICEBOX_HOME", str(home))
    monkeypatch.setenv("PATH", f"{bin_}{os.pathsep}{os.environ['PATH']}")
    spec = importlib.util.spec_from_file_location("voicebox_server", SERVER)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.JOBS.mkdir(parents=True)
    httpd = ThreadingHTTPServer(("127.0.0.1", 0), mod.H)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{httpd.server_address[1]}", mod
    httpd.shutdown()


def wait_for(base: str, job: str, want: str) -> dict:
    for _ in range(100):
        _, body = call(base, f"/jobs/{job}")
        state = json.loads(body)
        if state["state"].startswith(want):
            return state
        time.sleep(0.1)
    raise AssertionError(f"job {job} never reached {want!r}: {state}")


def test_a_wrong_or_missing_token_is_refused(box):
    base, _ = box
    assert call(base, "/health", token="nope")[0] == 401
    assert call(base, "/health", token=None)[0] == 401
    assert call(base, "/jobs", token="nope", body=job_tar())[0] == 401


def test_health_says_whether_it_is_busy(box):
    base, _ = box
    status, body = call(base, "/health")
    assert status == 200
    assert json.loads(body)["busy"] is False


def test_a_job_renders_and_its_result_comes_back(box):
    base, _ = box
    status, body = call(base, "/jobs", body=job_tar(["--gap", "0.3"]))
    assert status == 202
    job = json.loads(body)["id"]
    wait_for(base, job, "done")
    status, result = call(base, f"/jobs/{job}/result")
    assert status == 200
    names = tarfile.open(fileobj=io.BytesIO(result), mode="r:gz").getnames()
    assert "episode.wav" in names and "clips/01.wav" in names, names


def test_a_failed_render_is_reported_not_left_running(box, monkeypatch):
    base, _ = box
    monkeypatch.setenv("FAKE_UV_MODE", "fail")
    job = json.loads(call(base, "/jobs", body=job_tar())[1])["id"]
    state = wait_for(base, job, "failed")
    assert "exit 3" in state["state"]
    assert call(base, f"/jobs/{job}/result")[0] == 409  # no result for a failed job


def test_a_crash_in_the_server_does_not_leave_the_job_running(box):
    base, mod = box
    job = "crash001"
    (mod.JOBS / job).mkdir()  # no episode, args or uv call can run from a missing dir
    mod.jobs[job] = {"state": "queued"}
    (mod.JOBS / job).rmdir()
    mod.run(job)
    assert mod.jobs[job]["state"].startswith("failed")


def test_an_unknown_job_is_404(box):
    base, _ = box
    assert call(base, "/jobs/nope")[0] == 404

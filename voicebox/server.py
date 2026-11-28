"""Voicebox: a tiny LAN render server for the perform voice stack.

POST /jobs            body = job.tar.gz (episode.md, voices/, plugin/scripts, plugin/voices)  -> {"id"}
GET  /jobs/<id>       -> {"state": queued|running|done|failed, "log": last lines}
GET  /jobs/<id>/result -> result.tar.gz (episode.wav, clips/)
GET  /health          -> host, busy, model cached
Every request needs header X-Token (the token in ~/voicebox/token). Stdlib only.
"""
import io, json, os, shutil, socket, subprocess, sys, tarfile, threading, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HOME = Path(os.environ.get("VOICEBOX_HOME", Path.home() / "voicebox"))
JOBS = HOME / "jobs"
TOKEN = (HOME / "token").read_text().strip()
PORT = int(os.environ.get("VOICEBOX_PORT", "8790"))
MODEL_DIR = Path.home() / ".cache/huggingface/hub/models--mlx-community--fish-audio-drama-3-3bit"
jobs: dict[str, dict] = {}
lock = threading.Lock()  # one render at a time: two models do not fit in memory


def run(job_id: str) -> None:
    j = jobs[job_id]
    d = JOBS / job_id
    with lock:
        j["state"] = "running"
        try:
            render(j, d)
        except Exception as e:  # a crash must not leave the job "running" forever
            j["state"] = f"failed ({type(e).__name__}: {e})"


def render(j: dict, d: Path) -> None:
    args = json.loads((d / "args.json").read_text()) if (d / "args.json").exists() else []
    cmd = ["uv", "run", "plugin/scripts/scene.py", "episode.md", "episode.wav", "--clips", "clips", *args]
    env = {**os.environ, "PERFORM_VOICES": str(d / "voices"), "HF_HUB_OFFLINE": "1"}
    with open(d / "render.log", "w") as log:
        code = subprocess.call(cmd, cwd=d, env=env, stdout=log, stderr=subprocess.STDOUT)
    if code == 0:
        with tarfile.open(d / "result.tar.gz", "w:gz") as t:
            t.add(d / "episode.wav", "episode.wav")
            t.add(d / "clips", "clips")
        j["state"] = "done"
    else:
        j["state"] = f"failed (exit {code})"


class H(BaseHTTPRequestHandler):
    def reply(self, code, body, ctype="application/json"):
        data = json.dumps(body).encode() if ctype == "application/json" else body
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def authed(self):
        if self.headers.get("X-Token") != TOKEN:
            self.reply(401, {"error": "bad token"})
            return False
        return True

    def do_GET(self):
        if not self.authed():
            return
        p = self.path.strip("/").split("/")
        if p == ["health"]:
            return self.reply(200, {"host": socket.gethostname(), "busy": lock.locked(), "model_cached": MODEL_DIR.exists(),
                                    "jobs": {k: v["state"] for k, v in jobs.items()}})
        if len(p) >= 2 and p[0] == "jobs" and p[1] in jobs:
            d = JOBS / p[1]
            if len(p) == 3 and p[2] == "result":
                f = d / "result.tar.gz"
                return self.reply(200, f.read_bytes(), "application/gzip") if f.exists() else self.reply(409, {"error": "not done"})
            log = (d / "render.log").read_text(errors="replace").splitlines()[-12:] if (d / "render.log").exists() else []
            return self.reply(200, {"state": jobs[p[1]]["state"], "log": log})
        self.reply(404, {"error": "not found"})

    def do_POST(self):
        if not self.authed():
            return
        if self.path.strip("/") != "jobs":
            return self.reply(404, {"error": "not found"})
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        job_id = uuid.uuid4().hex[:8]
        d = JOBS / job_id
        d.mkdir(parents=True)
        with tarfile.open(fileobj=io.BytesIO(body), mode="r:gz") as t:
            t.extractall(d, filter="data")
        jobs[job_id] = {"state": "queued"}
        threading.Thread(target=run, args=(job_id,), daemon=True).start()
        self.reply(202, {"id": job_id})

    def log_message(self, fmt, *a):
        sys.stderr.write("[voicebox] " + fmt % a + "\n")


if __name__ == "__main__":
    JOBS.mkdir(parents=True, exist_ok=True)
    for old in JOBS.iterdir():  # keep the last few runs only
        if old.is_dir() and old.stat().st_mtime < __import__("time").time() - 3 * 86400:
            shutil.rmtree(old, ignore_errors=True)
    print(f"[voicebox] listening on 0.0.0.0:{PORT} as {socket.gethostname()}", flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), H).serve_forever()

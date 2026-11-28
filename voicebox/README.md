# voicebox: render on another Mac

A small LAN server that renders an episode (Fish Drama 3 on MLX) on a second Apple Silicon Mac,
so the machine you work on stays free. Stdlib only, one render at a time, `X-Token` auth.

| File | Job |
| --- | --- |
| `server.py` | HTTP server: `GET /health`, `POST /jobs`, `GET /jobs/<id>`, `GET /jobs/<id>/result` |
| `render.sh` | Client. Packs the episode, voices and this plugin's scripts, submits, polls, unpacks `clips/` and `episode.wav` |
| `start.sh` | On the render Mac: keeps it awake, prints URL and token, runs the server |
| `setup.sh`, `build-one-liner.sh` | Bootstrap for a fresh, unmanaged Mac (one pasted line) |

## Render

Run from the project directory (the one holding `voice/episode.md` and `voices/`):

```bash
VOICEBOX=http://<host>:8790 VOICEBOX_TOKEN=<token> path/to/iorlas-perform/voicebox/render.sh
```

Env: `EPISODE` (default `voice/episode.md`), `OUT` (default `voice`), `VOICES` (default `voices`),
`PERFORM_PLUGIN` (default: this repo). Extra arguments go to `scene.py`; `--gap 0.3` is the default.

The server needs only `uv`: each job carries the plugin scripts, so client and server never drift.

## Tests

`uv run --with pytest pytest tests/test_voicebox.py` drives the server over HTTP with a fake `uv`.

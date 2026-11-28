#!/bin/bash
# Render an episode on the voicebox Mac and unpack clips next to it. Run from the project dir.
# Usage: VOICEBOX=http://g.local:8790 VOICEBOX_TOKEN=... voicebox/render.sh [extra scene.py args]
# Env: EPISODE (default voice/episode.md), OUT (default voice), VOICES (default voices), PERFORM_PLUGIN
# Through a tunnel: ssh -f -N -L 8790:g.local:8790 <host>  then  VOICEBOX=http://localhost:8790
set -euo pipefail
URL="${VOICEBOX:?set VOICEBOX, e.g. http://g.local:8790}"
TOK="${VOICEBOX_TOKEN:?set VOICEBOX_TOKEN (printed by voicebox/start.sh)}"
PLUGIN="${PERFORM_PLUGIN:-$(cd "$(dirname "$0")/.." && pwd)}"  # this repo is the plugin
EPISODE="${EPISODE:-voice/episode.md}"; OUT="${OUT:-voice}"; VOICES="${VOICES:-voices}"
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT

mkdir -p "$W/job/plugin" "$W/job/voices"
cp "$EPISODE" "$W/job/episode.md"
cp -R "$PLUGIN/scripts" "$W/job/plugin/scripts"
cp -R "$PLUGIN/voices" "$W/job/plugin/voices"
for d in skills contracts; do [ -d "$PLUGIN/$d" ] && cp -R "$PLUGIN/$d" "$W/job/plugin/$d"; done
cp "$VOICES"/* "$W/job/voices/"
python3 -c 'import json,sys; print(json.dumps(sys.argv[1:]))' --gap 0.3 "$@" > "$W/job/args.json"
tar -czf "$W/job.tgz" -C "$W/job" .

curl -fsS -H "X-Token: $TOK" "$URL/health" || { echo "voicebox not reachable at $URL"; exit 1; }; echo
ID=$(curl -fsS -H "X-Token: $TOK" --data-binary @"$W/job.tgz" "$URL/jobs" | python3 -c 'import json,sys; print(json.load(sys.stdin)["id"])')
echo "job $ID"
while :; do
  S=$(curl -fsS -H "X-Token: $TOK" "$URL/jobs/$ID")
  ST=$(python3 -c 'import json,sys; print(json.loads(sys.argv[1])["state"])' "$S")
  python3 -c 'import json,sys; l=json.loads(sys.argv[1])["log"]; print(l[-1] if l else "")' "$S"
  [ "$ST" = done ] && break
  case "$ST" in failed*) echo "$S"; exit 1;; esac
  sleep 10
done
curl -fsS -H "X-Token: $TOK" -o "$W/result.tgz" "$URL/jobs/$ID/result"
rm -rf "$OUT/clips" && mkdir -p "$OUT/clips" && tar -xzf "$W/result.tgz" -C "$OUT"
echo "clips: $(ls "$OUT/clips" | wc -l | tr -d ' ') in $OUT/clips, full mix $OUT/episode.wav"

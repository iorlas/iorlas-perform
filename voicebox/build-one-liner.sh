#!/bin/bash
# Builds one-liner.txt (paste into a fresh Mac) from setup.sh + server.py + start.sh, with this Mac's SSH key.
set -euo pipefail
cd "$(dirname "$0")"
z() { gzip -9c "$1" | base64 | tr -d '\n'; }
K=$(cat ~/.ssh/id_ed25519.pub)
SRV=$(z server.py); ST=$(z start.sh)
python3 - "$K" "$SRV" "$ST" <<'PY'
import sys
k, srv, st = sys.argv[1:]
s = open('setup.sh').read().replace('__PUBKEY__', k).replace('__SERVER_B64__', srv).replace('__START_B64__', st)
open('.setup.built.sh', 'w').write(s)
PY
bash -n .setup.built.sh
echo "echo $(z .setup.built.sh) | base64 -d | gunzip > /tmp/voicebox-setup.sh && bash /tmp/voicebox-setup.sh" > one-liner.txt
rm .setup.built.sh
echo "one-liner.txt: $(wc -c < one-liner.txt) bytes"

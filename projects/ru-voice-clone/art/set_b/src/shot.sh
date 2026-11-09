#!/bin/zsh
# usage: shot.sh in.html out.png
C=/Users/iorlas/.cache/hyperframes/chrome/chrome-headless-shell/mac_arm-152.0.7977.30/chrome-headless-shell-mac-arm64/chrome-headless-shell
rm -f "$2"
$C --no-sandbox --allow-file-access-from-files --hide-scrollbars --window-size=${3:-1280,720} --screenshot="$2" --virtual-time-budget=3000 "file://$1" >/dev/null 2>&1 &
P=$!
for i in {1..60}; do [ -s "$2" ] && break; sleep 0.5; done
sleep 0.5; kill $P 2>/dev/null; wait $P 2>/dev/null; ls -la "$2"

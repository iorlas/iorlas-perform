#!/bin/bash
# Runs the voicebox render server and keeps this Mac awake, lid closed included.
# Ctrl-C (or closing the terminal) stops the server and gives normal sleep back.
export PATH="$HOME/.local/bin:/opt/homebrew/bin:$PATH"
PORT="${VOICEBOX_PORT:-8790}"

echo "Asking for your password once: needed to keep the Mac awake with the lid closed."
sudo -v || exit 1

cleanup() {
  trap - EXIT INT TERM
  echo; echo "[voicebox] stopping, giving normal sleep back"
  [ -n "${SRV:-}" ] && kill "$SRV" 2>/dev/null
  sudo pmset -a disablesleep 0
  exit 0
}
trap cleanup EXIT INT TERM

sudo pmset -a disablesleep 1          # lid-closed (clamshell) sleep off while this runs
caffeinate -dimsu -w $$ &             # idle / display / disk sleep off; exits with this script
( while kill -0 $$ 2>/dev/null; do sudo -n true; sleep 60; done ) 2>/dev/null &  # keep sudo fresh for cleanup

echo "[voicebox] URL:   http://$(scutil --get LocalHostName).local:$PORT   (or http://$(ipconfig getifaddr en0 || ipconfig getifaddr en1):$PORT)"
echo "[voicebox] token: $(cat "$HOME/voicebox/token")"
uv run --no-project --python 3.12 "$HOME/voicebox/server.py" &
SRV=$!
wait "$SRV"

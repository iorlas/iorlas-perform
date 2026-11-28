#!/bin/bash
# Prepares a second Apple Silicon Mac to render voices for the babushka demo, and prints a report.
# Safe to re-run. Paste the whole REPORT block back. When all checks pass it starts ~/start-voicebox.sh.
set -u
PUBKEY='__PUBKEY__'
MODEL='mlx-community/fish-audio-drama-3-3bit'
ok=(); bad=()
pass() { ok+=("$1"); echo "  ✅ $1"; }
fail() { bad+=("$1"); echo "  ❌ $1"; }
warn() { warns+=("$1"); echo "  ⚠️  $1"; }
warns=()
echo "== babushka voice box setup =="

# hardware
[ "$(uname -m)" = arm64 ] && pass "Apple Silicon" || fail "not Apple Silicon ($(uname -m)): MLX cannot run here"
ram=$(( $(sysctl -n hw.memsize) / 1073741824 ))
[ "$ram" -ge 32 ] && pass "RAM ${ram} GB" || fail "RAM ${ram} GB, need 32+"
free=$(df -g "$HOME" | awk 'NR==2{print $4}')
[ "$free" -ge 25 ] && pass "disk free ${free} GB" || fail "disk free ${free} GB, need 25+ for the model"

# tools
if ! command -v uv >/dev/null; then echo "  … installing uv"; curl -LsSf https://astral.sh/uv/install.sh | sh >/dev/null 2>&1; export PATH="$HOME/.local/bin:$PATH"; fi
command -v uv >/dev/null && pass "uv $(uv --version | cut -d' ' -f2)" || fail "uv missing and install failed"
if ! command -v ffmpeg >/dev/null; then
  if command -v brew >/dev/null; then echo "  … installing ffmpeg (brew)"; brew install ffmpeg >/dev/null 2>&1; fi
fi
command -v ffmpeg >/dev/null && pass "ffmpeg" || fail "ffmpeg missing: install Homebrew (brew.sh) then: brew install ffmpeg"

# ssh access for the other Mac
mkdir -p ~/.ssh && chmod 700 ~/.ssh && touch ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys
grep -qF "$PUBKEY" ~/.ssh/authorized_keys || echo "$PUBKEY" >> ~/.ssh/authorized_keys
pass "render key in authorized_keys"
if nc -z -G 2 127.0.0.1 22 2>/dev/null; then pass "Remote Login (ssh) on"
else warn "Remote Login off (only needed for ssh from the other Mac): System Settings > General > Sharing > Remote Login"; fi

# voicebox server + start script + token
mkdir -p ~/voicebox
echo "__SERVER_B64__" | base64 -d | gunzip > ~/voicebox/server.py
echo "__START_B64__" | base64 -d | gunzip > ~/start-voicebox.sh && chmod +x ~/start-voicebox.sh
[ -s ~/voicebox/token ] || (openssl rand -hex 16 > ~/voicebox/token)
pass "voicebox installed: ~/start-voicebox.sh (port 8790)"

# model (~20 GB, resumes if interrupted)
echo "  … downloading $MODEL (about 20 GB, resumes on re-run)"
if uvx --quiet --from 'huggingface_hub[cli]' hf download "$MODEL" >/dev/null; then pass "Drama 3 model cached"
else fail "model download failed (see the error above; re-run to resume)"; fi

# Whisper for the speech check (~1.6 GB); jobs run offline, so it must be cached now
if uvx --quiet --from 'huggingface_hub[cli]' hf download mlx-community/whisper-large-v3-turbo >/tmp/voicebox-whisper.log 2>&1; then pass "Whisper cached (speech check on)"
else warn "Whisper not cached, speech check off: render with --no-check-speech ($(grep -m1 -i error /tmp/voicebox-whisper.log || tail -1 /tmp/voicebox-whisper.log))"; fi

# render deps, pre-fetched so the first job does not download them
if uv run --quiet --no-project --python 3.12 --with 'mlx-audio>=0.6.2' --with mlx-whisper --with soundfile --with pyloudnorm --with scipy python -c "import mlx_audio" >/tmp/voicebox-deps.log 2>&1; then pass "render deps (mlx-audio)"
else fail "render deps failed: $(tail -1 /tmp/voicebox-deps.log)"; fi

# MLX on the GPU
if uv run --quiet --no-project --with mlx python -c "import mlx.core as m; a=m.ones((256,256)); print(m.default_device(), float((a@a).sum()))" >/tmp/voicebox-mlx.log 2>&1; then pass "MLX $(cat /tmp/voicebox-mlx.log)"
else fail "MLX test failed: $(tail -1 /tmp/voicebox-mlx.log)"; fi

echo
echo "===== REPORT (paste this back) ====="
echo "host: $(scutil --get LocalHostName 2>/dev/null).local  user: $(whoami)  macOS $(sw_vers -productVersion)"
echo "ips: $(ipconfig getifaddr en0 2>/dev/null) $(ipconfig getifaddr en1 2>/dev/null)"
echo "voicebox: run ~/start-voicebox.sh   url http://$(scutil --get LocalHostName 2>/dev/null).local:8790   token $(cat ~/voicebox/token 2>/dev/null)"
echo "firewall: $(/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate 2>/dev/null) (if on, allow python when macOS asks)"
echo "tailscale: $(command -v tailscale >/dev/null && tailscale ip -4 2>/dev/null || echo none)"
echo "ok: ${#ok[@]}  failed: ${#bad[@]}"
for w in "${warns[@]+"${warns[@]}"}"; do echo "WARN: $w"; done
for b in "${bad[@]+"${bad[@]}"}"; do echo "FAIL: $b"; done
[ ${#bad[@]} -eq 0 ] && echo "READY"
echo "===================================="
if [ ${#bad[@]} -eq 0 ]; then echo; echo "Starting the voice stack. Ctrl-C stops it and gives normal sleep back."; exec "$HOME/start-voicebox.sh"; fi
echo "Not starting: fix the FAIL lines, then paste the one-liner again."
exit 1

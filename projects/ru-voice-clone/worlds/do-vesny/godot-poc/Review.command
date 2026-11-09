#!/bin/zsh
set -e
cd -- "${0:A:h}"
./Prepare.command
exec /Applications/Godot_mono.app/Contents/MacOS/Godot --path . -- --workspace --pause-at=9.1

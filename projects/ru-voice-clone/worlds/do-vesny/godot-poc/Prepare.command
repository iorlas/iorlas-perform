#!/bin/zsh
set -e
cd -- "${0:A:h}"
workspace_root="${PWD:h:h:h}"
"$workspace_root/.venv/bin/python" compile_scene.py
"$workspace_root/.venv/bin/python" "$workspace_root/asset-library/tools/objects.py" resolve objects.yaml
"$workspace_root/.venv/bin/python" preflight_story.py
node build_assets.mjs
"$workspace_root/.venv/bin/python" build_sound.py
/Applications/Godot_mono.app/Contents/MacOS/Godot --headless --path . --editor --import --quit > renders/import.log 2>&1

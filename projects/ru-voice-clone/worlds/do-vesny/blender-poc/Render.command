#!/bin/zsh
set -e
cd -- "${0:A:h}"
workspace_root="${PWD:h:h:h}"
"$workspace_root/.venv/bin/python" prepare.py
/Applications/Blender.app/Contents/MacOS/Blender --background --python build_scene.py -- --frames all > renders/render.log 2>&1
"$workspace_root/.venv/bin/python" encode.py
/Applications/Blender.app/Contents/MacOS/Blender --background --python verify_native.py > renders/native-check.log 2>&1

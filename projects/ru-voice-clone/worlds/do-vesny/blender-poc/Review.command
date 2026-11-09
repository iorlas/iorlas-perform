#!/bin/zsh
set -e
cd -- "${0:A:h}"
exec /Applications/Blender.app/Contents/MacOS/Blender "$HOME/Library/Caches/ru-film-assets/blender/do-vesny/scene.blend" --python setup_review.py

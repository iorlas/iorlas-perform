#!/bin/zsh
# Wait for the part 2 render to write its wav, then run the queued renders one by one.
cd ~/Workspaces/ru-voice-clone
SCENE=~/Workspaces/iorlas-perform/scripts/scene.py
until [[ -f stories/senior_vadik_2.timeline.json ]]; do sleep 5; done
uv run -q $SCENE scenes/translit.txt scenes/translit.wav --clips scenes/translit 2>&1 | grep -E "^\[[0-9]|wav:"
uv run -q $SCENE stories/senior_vadik_2_memes.txt stories/senior_vadik_2_memes.wav 2>&1 | grep -E "^\[perform|wav:"

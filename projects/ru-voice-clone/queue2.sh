#!/bin/zsh
# Wait for the part 2 render (PID passed in) to exit, then render the intro and the tone test.
cd ~/Workspaces/ru-voice-clone
SCENE=~/Workspaces/iorlas-perform/scripts/scene.py
while kill -0 $1 2>/dev/null; do sleep 5; done
uv run -q $SCENE stories/intro.md stories/intro.wav 2>&1 | grep -E "^\[perform\] (done|lint e)|wav:"
uv run -q $SCENE scenes/tone_test.md scenes/tone_test.wav --clips scenes/tone_test 2>&1 | grep -E "^\[perform\] (done|lint e|[0-9])|wav:"

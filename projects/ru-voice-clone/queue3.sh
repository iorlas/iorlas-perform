#!/bin/zsh
# After the tone test (queue2, PID $1): design three narrator candidates, then render the narrator A/B.
cd ~/Workspaces/ru-voice-clone
S=~/Workspaces/iorlas-perform/scripts
while kill -0 $1 2>/dev/null; do sleep 5; done
LINE="Он думал, что всё под контролем. Разумеется, он ошибался. Как, впрочем, и всегда по вторникам."
uv run -q $S/design_voice.py narrator_b "A native Russian male audiobook narrator in his fifties from Moscow, deep warm baritone, calm and dry, ironic understatement, crisp standard Russian diction, no foreign accent" --line "$LINE" 2>&1 | grep -v Warning | tail -1
uv run -q $S/design_voice.py narrator_c "A native Russian male radio host in his forties from Saint Petersburg, velvety low voice, deadpan sarcasm, unhurried, perfect literary Russian pronunciation, no accent" --line "$LINE" 2>&1 | grep -v Warning | tail -1
uv run -q $S/design_voice.py narrator_d "An old Soviet documentary narrator, Russian man in his sixties, deep resonant voice, solemn but secretly amused, theatrical, flawless native Russian" --line "$LINE" 2>&1 | grep -v Warning | tail -1
uv run -q $S/scene.py scenes/narrator_test.md scenes/narrator_test.wav --clips scenes/narrator_test 2>&1 | grep -E "^\[perform\] (done|lint e)|wav:"

#!/bin/zsh
set -e
cd -- "${0:A:h}"
./Prepare.command
godot_bin=/Applications/Godot_mono.app/Contents/MacOS/Godot
"$godot_bin" --path . --write-movie renders/godot-poc.avi --fixed-fps 30 --quit-after 360 --disable-vsync > renders/render.log 2>&1
ffmpeg -v error -y -i renders/godot-poc.avi -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart renders/godot-poc.mp4
ffmpeg -v error -y -ss 9 -i renders/godot-poc.mp4 -frames:v 1 renders/preview.png

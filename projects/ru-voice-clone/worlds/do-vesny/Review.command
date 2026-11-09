#!/bin/zsh
set -e
cd -- "${0:A:h}"
exec ./blender-poc/Review.command

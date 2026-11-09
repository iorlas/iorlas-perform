"""Shared paths for the pinned, session-local Blender Lab integration."""
import os
from pathlib import Path

REVISION = 'dbbf836ad4b1025f14a2b3b504c43903f39e0b04'
UPSTREAM = 'https://projects.blender.org/lab/blender_mcp.git'
ROOT = Path(__file__).resolve().parents[2]
CACHE = Path(os.environ.get('BLENDER_AGENT_CACHE', Path.home() / 'Library/Caches/ru-film-tools/blender-lab-mcp'))
SOURCE = CACHE / REVISION
PYTHON = CACHE / 'venv/bin/python'
SERVER = CACHE / 'venv/bin/blender-mcp'
BLENDER = Path(os.environ.get('BLENDER_BIN', '/Applications/Blender.app/Contents/MacOS/Blender'))
ORIGINAL = Path.home() / 'Library/Caches/ru-film-assets/blender/do-vesny/scene.blend'
COPY = ORIGINAL.with_name('scene-mcp-trial.blend')
PORT = int(os.environ.get('BLENDER_MCP_PORT', '9877'))
EVIDENCE = ROOT / 'worlds/do-vesny/blender-poc/renders/mcp-trial'

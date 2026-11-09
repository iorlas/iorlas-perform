"""Bounded MCP stdio client: list tools or call one, saving images without base64 logs."""
import argparse
import asyncio
import base64
from contextlib import asynccontextmanager
import json
import os
from pathlib import Path
import time
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from settings import CACHE, PORT, SERVER

@asynccontextmanager
async def connect():
    params = StdioServerParameters(command=str(SERVER), args=['--transport', 'stdio'],
        env=dict(os.environ, BLENDER_MCP_HOST='127.0.0.1', BLENDER_MCP_PORT=str(PORT)))
    with (CACHE / 'mcp-server.log').open('a') as log:
        async with stdio_client(params, errlog=log) as (reader, writer):
            async with ClientSession(reader, writer) as session:
                await asyncio.wait_for(session.initialize(), 20)
                yield session

async def call(session, name, arguments=None, *, image_path=None, timeout=45, refresh=True):
    started = time.monotonic()
    redraw_seconds = None
    if refresh and name in ('get_screenshot_of_window_as_image','get_screenshot_of_area_as_image'):
        # On this Mac, bare screenshots after file-open cycled through stale
        # swapchain buffers. Explicitly populate them before reading a capture.
        redraw = await call(session,'execute_blender_code',{'code':'''import bpy
window=bpy.context.window
for area in window.screen.areas: area.tag_redraw()
with bpy.context.temp_override(window=window):
    bpy.ops.wm.redraw_timer(type='DRAW_WIN_SWAP',iterations=3)
result={'redrawn':True}
'''},timeout=timeout)
        result_of(redraw)
        redraw_seconds = redraw['seconds']
    response = await asyncio.wait_for(session.call_tool(name, arguments or {}), timeout)
    output = {'tool': name, 'seconds': round(time.monotonic() - started, 3),
              'is_error': bool(response.isError), 'content': []}
    if redraw_seconds is not None:
        output['redraw_seconds'] = redraw_seconds
    for block in response.content:
        if block.type == 'image':
            if image_path is None:
                raise ValueError('Image tool requires an output path')
            Path(image_path).write_bytes(base64.b64decode(block.data))
            output['content'].append({'type': 'image', 'path': str(image_path)})
        elif block.type == 'text':
            try:
                value = json.loads(block.text)
            except json.JSONDecodeError:
                value = block.text
            output['content'].append(value)
        else:
            output['content'].append({'type': block.type})
    return output

def result_of(response):
    if response['is_error']:
        raise RuntimeError(response)
    data = response['content'][0]
    if isinstance(data, dict) and data.get('status') == 'error':
        raise RuntimeError(data)
    return data.get('result', data) if isinstance(data, dict) else data

async def main(args):
    async with connect() as session:
        if args.tool == 'list':
            data = [t.model_dump(mode='json') for t in (await session.list_tools()).tools]
        else:
            arguments = json.loads(args.json) if args.json else {}
            if args.code:
                arguments['code'] = Path(args.code).read_text()
            data = await call(session, args.tool, arguments, image_path=args.image, timeout=args.timeout)
        print(json.dumps(data, indent=2))
        if args.tool != 'list':
            try:
                result_of(data)
            except RuntimeError:
                return 1
        return 0

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tool', help='Tool name or list')
    parser.add_argument('--json', help='JSON arguments; prefer --code for multiline Python')
    parser.add_argument('--code', type=Path, help='Python source for execute_blender_code')
    parser.add_argument('--image', type=Path)
    parser.add_argument('--timeout', type=float, default=45)
    raise SystemExit(asyncio.run(main(parser.parse_args())))

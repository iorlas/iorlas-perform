"""Start an isolated graphical Blender on a copy, with a session-only Lab add-on."""
import argparse
import hashlib
import json
import os
import shutil
import socket
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path
from settings import BLENDER, CACHE, COPY, EVIDENCE, ORIGINAL, PORT, REVISION, SOURCE

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--reset-copy', action='store_true', help='Explicitly replace the trial copy from the original')
    args = parser.parse_args()
    if not SOURCE.exists():
        raise SystemExit('Run setup.py first')
    with socket.socket() as probe:
        probe.bind(('127.0.0.1', PORT))  # Fail before copying if another session owns the port.
    if args.reset_copy or not COPY.exists():
        shutil.copy2(ORIGINAL, COPY)
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ, BLENDER_AGENT_SOURCE=str(SOURCE), BLENDER_MCP_PORT=str(PORT))
    command = [str(BLENDER), '--factory-startup', '--online-mode', '--disable-autoexec',
               '--window-geometry', '40', '50', '1600', '1000', str(COPY),
               '--python-exit-code', '7', '--python', str(Path(__file__).with_name('bootstrap.py'))]
    log_path = CACHE / 'blender-session.log'
    with log_path.open('w') as log:
        process = subprocess.Popen(command, env=env, stdout=log, stderr=subprocess.STDOUT, start_new_session=True)
    record = {'pid': process.pid, 'port': PORT, 'original': str(ORIGINAL), 'copy': str(COPY),
              'original_sha256': digest(ORIGINAL), 'upstream_revision': REVISION,
              'started_utc': datetime.now(timezone.utc).isoformat(), 'log': str(log_path)}
    (CACHE / 'session.json').write_text(json.dumps(record, indent=2) + '\n')
    print(json.dumps(record, indent=2))
    deadline = time.monotonic()+45
    while time.monotonic()<deadline:
        if process.poll() is not None:
            raise SystemExit(f'Blender exited with {process.returncode}; see {log_path}')
        try:
            with socket.create_connection(('127.0.0.1',PORT), timeout=.3):
                print('Bridge is listening. Use client.py to inspect the active file.')
                break
        except OSError:
            time.sleep(.25)
    else:
        raise SystemExit(f'Bridge did not start within 45 seconds; see {log_path}')

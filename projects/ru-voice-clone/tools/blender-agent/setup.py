"""Install a pinned upstream pair in a private cache, never global Blender prefs."""
import subprocess
from pathlib import Path
from settings import CACHE, SOURCE, REVISION, UPSTREAM, PYTHON

def run(*args):
    subprocess.run([str(a) for a in args], check=True)

if __name__ == '__main__':
    CACHE.mkdir(parents=True, exist_ok=True)
    if not SOURCE.exists():
        run('git', 'clone', UPSTREAM, SOURCE)
        run('git', '-C', SOURCE, 'checkout', '--detach', REVISION)
    actual = subprocess.check_output(['git', '-C', str(SOURCE), 'rev-parse', 'HEAD'], text=True).strip()
    if actual != REVISION:
        raise SystemExit(f'Unexpected upstream revision: {actual}')
    if not PYTHON.exists():
        run('uv', 'venv', '--python', 'python3.15', CACHE / 'venv')
    lock = Path(__file__).with_name('requirements.lock.txt')
    if lock.exists():
        run('uv', 'pip', 'install', '--python', PYTHON, '-r', lock)
    run('uv', 'pip', 'install', '--python', PYTHON, '--no-deps' if lock.exists() else '--upgrade', SOURCE / 'mcp')
    print(f'Ready: {PYTHON}; upstream {REVISION}')

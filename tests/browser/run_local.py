"""Run targeted Playwright checks with explicit server teardown on Windows."""
import os
from pathlib import Path
import subprocess
import sys
import time
from urllib.request import urlopen

root = Path(__file__).resolve().parents[2]
os.chdir(root)
if Path("node_modules/browsers").is_dir():
    os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(root / "node_modules/browsers"))
server = subprocess.Popen([sys.executable, "tests/browser/serve.py"])
try:
    for attempt in range(30):
        if server.poll() is not None:
            raise RuntimeError("Test server failed to start. Check port 8080.")
        try:
            with urlopen("http://127.0.0.1:8080/", timeout=1) as response:
                if response.status == 200:
                    break
        except OSError:
            time.sleep(0.1)
    else:
        raise RuntimeError("Test server did not become ready.")
    sys.exit(subprocess.call([
        "node", "node_modules/playwright/cli.js", "test",
        "-c", "tests/browser/managed.config.mjs", *sys.argv[1:]
    ]))
finally:
    server.terminate()
    server.wait()

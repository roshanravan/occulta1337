"""Run targeted Playwright checks with explicit, timeout-guarded server teardown on Windows."""
import os
from pathlib import Path
import socket
import subprocess
import sys
import time
from urllib.request import urlopen


def _port_open(host, port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.25)
        return sock.connect_ex((host, port)) == 0


def _stop_server(proc):
    if proc.poll() is not None:
        return
    proc.terminate()
    try:
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        proc.kill()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            pass


def main():
    root = Path(__file__).resolve().parents[2]
    os.chdir(root)
    if Path("node_modules/browsers").is_dir():
        os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(root / "node_modules/browsers"))

    args = list(sys.argv[1:])
    verbose = False
    if "--verbose" in args:
        verbose = True
        args.remove("--verbose")

    if _port_open("127.0.0.1", 8080):
        raise RuntimeError(
            "Port 127.0.0.1:8080 is already in use. Stop the existing server before running tests."
        )

    env = os.environ.copy()
    if not verbose:
        env.setdefault("OCCULTA_SERVE_QUIET", "1")

    server = subprocess.Popen([sys.executable, "tests/browser/serve.py"], env=env)
    try:
        for _ in range(50):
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
        return subprocess.call([
            "node", "node_modules/playwright/cli.js", "test",
            "-c", "tests/browser/managed.config.mjs", *args
        ])
    finally:
        _stop_server(server)


if __name__ == "__main__":
    sys.exit(main())

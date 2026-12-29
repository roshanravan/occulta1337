from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import signal
import sys
from urllib.parse import urlsplit

BENIGN_SOCKET_ERRORS = (ConnectionResetError, ConnectionAbortedError, BrokenPipeError)
QUIET = os.environ.get('OCCULTA_SERVE_QUIET') == '1'


class QuietThreadingHTTPServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    request_queue_size = 128

    def handle_error(self, request, client_address):
        _, exc, _ = sys.exc_info()
        if isinstance(exc, BENIGN_SOCKET_ERRORS):
            return
        if isinstance(exc, OSError) and getattr(exc, 'winerror', None) in (10053, 10054):
            return
        super().handle_error(request, client_address)


class Handler(SimpleHTTPRequestHandler):
    previous = True
    protocol_version = 'HTTP/1.1'

    def log_message(self, format, *args):
        if QUIET:
            return
        super().log_message(format, *args)

    def handle_one_request(self):
        try:
            super().handle_one_request()
        except BENIGN_SOCKET_ERRORS:
            self.close_connection = True
        except OSError as exc:
            if getattr(exc, 'winerror', None) in (10053, 10054):
                self.close_connection = True
            else:
                raise

    def do_GET(self):
        # Local-only upgrade fixture. Keep published worker and release ID intact.
        if self.path == '/upgrade/?old':
            Handler.previous = True
        if self.path == '/upgrade/?view=profile' and Handler.previous:
            data = b'<p>Previous profile</p>'
            self.send_response(200)
            self.send_header('Content-Type', 'text/html')
            self.send_header('Cache-Control', 'public, max-age=3600')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        if self.path == '/upgrade/next':
            Handler.previous = False
        if self.path in ('/migration/start.html', '/upgrade/next'):
            self.send_response(200)
            self.send_header('Content-Type', 'text/html')
            self.send_header('Content-Length', '15')
            self.end_headers()
            self.wfile.write(b'<!doctype html>')
            return
        if self.path in ('/upgrade/sw.js', '/migration/previous.mjs', '/migration/candidate.mjs', '/migration/sw.js'):
            worker = Path('sw.js').read_text(encoding='utf8')
            if self.path == '/migration/previous.mjs' or (self.path == '/upgrade/sw.js' and Handler.previous):
                if self.path == '/upgrade/sw.js':
                    worker = worker.replace('occulta-hq-v5.16.0', 'occulta-hq-v5.15.0')
                    for new_entry in (
                        ",'./data/roze-builds-2.1.3.0.json'",
                        ",'./assets/roze-explorer.mjs'",
                    ):
                        worker = worker.replace(new_entry, '')
                else:
                    worker = worker.replace("'./assets/gear/ad1-plus.svg',", "")
                    worker = worker.replace("fetch(e.request,e.request.mode==='navigate'?{cache:'reload'}:undefined)", "fetch(e.request)")
                    worker = worker.split(",'./data/personal-loadouts.json'")[0] + "];self.addEventListener('install'" + worker.split("];self.addEventListener('install'")[1]
                    worker = worker.replace("'./assets/loadout-gallery.mjs',", '')
                    worker = worker.replace("'./assets/private-loadouts.mjs','./assets/community-hq.mjs',", '')
                    for new_entry in (
                        "'./data/roze-builds-2.1.3.0.json',",
                        "'./data/occulta-knowledge-index.json',",
                        "'./assets/concierge-rag.mjs',",
                        "'./assets/concierge-adapter.mjs',",
                        "'./assets/concierge-widget.mjs',",
                        "'./assets/weapon-lab.mjs',",
                        "'./assets/roze-explorer.mjs',",
                        "'./assets/player-stats.mjs',",
                    ):
                        worker = worker.replace(new_entry, '')
                    worker = worker.replace('occulta-hq-v5.16.0', 'occulta-hq-v5.9.0')
                    worker = worker.replace(",{cache:'reload'}))", "))")
            if self.path.endswith('.mjs'):
                worker = 'export function bindWorker(self){' + worker + '}'
            data = worker.encode()
            self.send_response(200)
            self.send_header('Content-Type', 'application/javascript')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        super().do_GET()

    def translate_path(self, path):
        p = urlsplit(path).path
        if p.startswith('/occulta1337/'):
            p = p[len('/occulta1337'):]
        if p.startswith('/upgrade/'):
            p = p[len('/upgrade'):]
        if p.startswith('/migration/'):
            p = p[len('/migration'):]
        return super().translate_path(p)


def main():
    httpd = QuietThreadingHTTPServer(('127.0.0.1', 8080), Handler)

    def _stop(_signum, _frame):
        raise KeyboardInterrupt()

    signal.signal(signal.SIGTERM, _stop)
    signal.signal(signal.SIGINT, _stop)
    try:
        httpd.serve_forever(poll_interval=0.2)
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()


if __name__ == '__main__':
    main()

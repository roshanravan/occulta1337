from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
from pathlib import Path
class Handler(SimpleHTTPRequestHandler):
    previous = True
    protocol_version = 'HTTP/1.1'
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
                    worker = worker.replace('occulta-hq-v5.13.3', 'occulta-hq-v5.13.2')
                else:
                    worker = worker.replace("'./assets/gear/ad1-plus.svg',", "")
                    worker = worker.replace("fetch(e.request,e.request.mode==='navigate'?{cache:'reload'}:undefined)", "fetch(e.request)")
                    worker = worker.split(",'./data/personal-loadouts.json'")[0] + "];self.addEventListener('install'" + worker.split("];self.addEventListener('install'")[1]
                    worker = worker.replace("'./assets/loadout-gallery.mjs',", '')
                    worker = worker.replace("'./assets/private-loadouts.mjs','./assets/community-hq.mjs',", '')
                    worker = worker.replace('occulta-hq-v5.13.3', 'occulta-hq-v5.9.0')
                    worker = worker.replace("CORE.map(url=>new Request(new URL(url,self.location.href),{cache:'reload'}))", "CORE")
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
ThreadingHTTPServer.request_queue_size = 128
ThreadingHTTPServer(('127.0.0.1', 8080), Handler).serve_forever()

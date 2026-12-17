from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
class Handler(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def translate_path(self, path):
        p = urlsplit(path).path
        if p.startswith('/occulta1337/'):
            p = p[len('/occulta1337'):]
        return super().translate_path(p)
ThreadingHTTPServer.request_queue_size = 128
ThreadingHTTPServer(('127.0.0.1', 8080), Handler).serve_forever()

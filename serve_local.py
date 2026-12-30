"""Local synthetic site with the same public CORS headers as the deployment config."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin','*')
        self.send_header('Referrer-Policy','no-referrer')
        super().end_headers()
    def guess_type(self, path):
        if path.endswith(('.js','.mjs')): return 'text/javascript'
        return super().guess_type(path)
if __name__=='__main__':
    ThreadingHTTPServer(('127.0.0.1',8081),partial(Handler,directory=str(Path(__file__).parent))).serve_forever()

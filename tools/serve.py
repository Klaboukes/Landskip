"""Serves the repo folder for development: python tools/serve.py [port]

Same as `python -m http.server`, except that it tells the browser to cache nothing. Without that a
reload can keep running an older brush.js or paint.js for minutes after the file changed, because
the browser only asks again for the page itself, not for the modules it imports.

It also takes pictures: the page sends its canvas with `PW.shot('bison-seed8')` (main.js), and the file
is written as bison-seed8.jpg in the folder named by SHOTS, or in <temp>/painted-world-shots. Not in the
repo: a picture is for showing the owner, not for keeping.

And it says whether a speed bench has its turn on this machine (/turn; turns.mjs), for a page that stands open: it
holds its picture still meanwhile (aside.js). One that paints all the same, because the owner uses it, says so.
"""
import http.server
import json
import os
import re
import sys
import tempfile
from urllib.parse import urlsplit

TURNS = os.path.join(tempfile.gettempdir(), 'landskip-turns')
SHOTS = os.environ.get('SHOTS') or os.path.join(tempfile.gettempdir(), 'painted-world-shots')


def bench_runs():
    """Whether the first ticket that is held (a file no other process may open) is a bench's."""
    try:
        found = (re.fullmatch(r'(\d+)-(alone|shared)\.lock', name) for name in os.listdir(TURNS))
        for ticket in sorted(filter(None, found), key=lambda one: int(one[1])):
            path = os.path.join(TURNS, ticket[0])
            try:
                open(path, 'rb').close()
            except PermissionError:
                with open(path[:-5] + '.json', encoding='utf-8') as about:
                    return bool(json.load(about).get('bench'))
            except FileNotFoundError:
                pass
    except (OSError, ValueError):
        pass
    return False


class Server(http.server.ThreadingHTTPServer):
    # the page asks for some thirty modules at once; with the usual queue of 5 Windows refuses some, and the page stays empty
    request_queue_size = 128


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        asked = urlsplit(self.path)
        if asked.path != '/turn':
            super().do_GET()
            return
        runs = bench_runs()
        if runs and asked.query == 'painting=1':
            with open(os.path.join(TURNS, 'painting'), 'w'):
                pass
        body = json.dumps({'bench': runs}).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        size = int(self.headers.get('Content-Length', 0))
        if not self.path.startswith('/shot?name=') or not 0 < size < 20_000_000:
            self.send_error(400)
            return
        name = re.sub(r'[^a-z0-9_-]', '', self.path.split('name=', 1)[1].lower())[:60] or 'shot'
        os.makedirs(SHOTS, exist_ok=True)
        path = os.path.join(SHOTS, name + '.jpg')
        with open(path, 'wb') as f:
            f.write(self.rfile.read(size))
        body = path.encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == '__main__':
    # The preview pane hands out another port through PORT when 8765 is taken (a second session, say).
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get('PORT', 8765))
    print(f'http://localhost:{port}/')
    Server(('127.0.0.1', port), Handler).serve_forever()

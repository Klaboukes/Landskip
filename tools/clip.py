"""Makes films of the frames that tools/clip.js sends: python tools/clip.py [folder]

Silent MP4 (H.264) of 30 frames a second, in clips/ beside the repository's files if no folder is named. They are not
for the repository, which would grow with every one: keep clips/ out of it (.git/info/exclude).
It needs ffmpeg: the one on the path, or the one that comes with the Python package imageio-ffmpeg.
"""
import http.server
import os
import re
import shutil
import subprocess
import sys

FOLDER = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'clips')
PAGES = re.compile(r'http://(localhost|127\.0\.0\.1):\d+')


def ffmpeg():
    found = shutil.which('ffmpeg')
    if found:
        return found
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


class Handler(http.server.BaseHTTPRequestHandler):
    film = None
    path_out = None
    frames = 0

    def answer(self, code, text):
        body = text.encode()
        self.send_response(code)
        origin = self.headers.get('Origin', '')
        if PAGES.fullmatch(origin):
            self.send_header('Access-Control-Allow-Origin', origin)
        self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        size = int(self.headers.get('Content-Length') or 0)
        body = self.rfile.read(size) if 0 < size < 30_000_000 else b''
        # only a page of this computer may have a film made
        if not PAGES.fullmatch(self.headers.get('Origin', '')):
            return self.answer(403, 'not from here')
        cls = Handler
        if self.path.startswith('/begin?name='):
            if cls.film:
                cls.film.kill()
            name = re.sub(r'[^a-z0-9_-]', '', self.path.split('name=', 1)[1].lower())[:60] or 'clip'
            os.makedirs(FOLDER, exist_ok=True)
            cls.path_out, cls.frames = os.path.join(FOLDER, name + '.mp4'), 0
            # -g: one whole picture at the beginning and none after it: each new one shows as a faint pulse in a still sky
            cls.film = subprocess.Popen(
                [ffmpeg(), '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1920x1080', '-framerate', '30', '-i', '-',
                 '-vf', 'vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow',
                 '-crf', '18', '-g', '9000', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                 '-movflags', '+faststart', '-an', cls.path_out],
                stdin=subprocess.PIPE)
            return self.answer(200, 'begun')
        if self.path.startswith('/frame?n=') and cls.film and len(body) == 1920 * 1080 * 4:
            # a frame whose answer got lost is sent again: it goes into the film once
            if int(self.path[9:]) < cls.frames:
                return self.answer(200, 'had it')
            cls.film.stdin.write(body)
            cls.frames += 1
            return self.answer(200, str(cls.frames))
        if self.path == '/end' and cls.film:
            cls.film.stdin.close()
            code = cls.film.wait()
            cls.film = None
            size = os.path.getsize(cls.path_out) / 1e6 if code == 0 else 0
            return self.answer(200 if code == 0 else 500, f'{cls.path_out}: {cls.frames} frames, {size:.1f} MB, ffmpeg says {code}')
        self.answer(400, 'what?')

    def log_message(self, *args):
        pass


if __name__ == '__main__':
    print(f'films go to {FOLDER}')
    http.server.HTTPServer(('127.0.0.1', 8790), Handler).serve_forever()

"""Draws 'town' (3D) and 'paper' (moving graphic) shots with a headless browser. Free, no GPU needed."""
import base64, functools, http.server, json, os, subprocess, sys, threading
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s.server_address[1]
def browser(p):
    args = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-dev-shm-usage"]
    exe = os.environ.get("CHROME_PATH")
    return p.chromium.launch(args=args, executable_path=exe) if exe else p.chromium.launch(args=args, channel="chrome")
def render(jobs, fps=30, stills=None):
    """jobs: [(spec, seconds, out.mp4)]. stills: only save one jpg per shot, at that fraction of the shot."""
    from playwright.sync_api import sync_playwright
    port = serve()
    with sync_playwright() as p:
        b = browser(p); pg = b.new_page(); errs = []; pg.on("pageerror", lambda e: (errs.append(str(e)), print("page:", e, file=sys.stderr))); pg.on("requestfailed", lambda r: print("missing", r.url, file=sys.stderr)); pg.on("response", lambda r: r.status > 399 and print(r.status, r.url, file=sys.stderr))
        pg.goto(f"http://127.0.0.1:{port}/studio/page.html"); pg.wait_for_function("window.ready", timeout=20000)
        for spec, secs, out in jobs:
            pg.evaluate("([s,d])=>start(s,d)", [spec, secs])
            if stills is not None:
                Path(out).write_bytes(base64.b64decode(pg.evaluate("t=>frame(t)", secs * stills))); continue
            ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(fps), "-i", "-",
                "-vf", "scale=in_range=pc:out_range=tv,setsar=1,format=yuv420p", "-color_range", "tv", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", str(out)], stdin=subprocess.PIPE)
            for i in range(round(secs * fps)): ff.stdin.write(base64.b64decode(pg.evaluate("t=>frame(t)", i / fps)))
            ff.stdin.close()
            if ff.wait(): sys.exit("ffmpeg failed on " + str(out))
        b.close()
        if errs: sys.exit("page errors: " + "; ".join(errs[:3]))

if __name__ == "__main__":
    render(json.loads(Path(sys.argv[1]).read_text()))

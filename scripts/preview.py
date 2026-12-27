"""Windows fallback when only Python 3 is installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import webbrowser

root = Path(__file__).resolve().parents[1] / "public"


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".webp": "image/webp",
        ".woff2": "font/woff2",
        ".json": "application/json",
    }


handler = partial(Handler, directory=str(root))
try:
    server = ThreadingHTTPServer(("127.0.0.1", 3000), handler)
except OSError:
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
with server:
    url = "http://127.0.0.1:{}/".format(server.server_port)
    print("CR7 - The Ronaldo Archive\n" + url + "\nPress Ctrl+C to stop.", flush=True)
    if "--open" in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
